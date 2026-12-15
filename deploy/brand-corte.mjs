import {readFile, writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {join} from 'node:path'
import {Marketing} from '../marketing.mjs'

const hash = bytes => createHash('sha256').update(bytes).digest('hex')

// Run against a staged assets directory. Existing renderer aliases stay valid.
export async function syncCorte(source, assets) {
  for (const [tone,alias] of [['color','color'],['blanco','white']]) {
    const prefix = join(source,'GCODE_horizontal_'+tone)
    const vector = await readFile(prefix+'.svg','utf8')
    if (!vector.includes('GCODE · Corte 03')) throw Error('Se esperaba el maestro Corte')
    const png = await readFile(prefix+'_2400.png')
    if (png.readUInt32BE(16)!==2400 || png.readUInt32BE(20)!==582) throw Error('Tamaño de firma inesperado')
    await writeFile(join(assets,'GCODE-'+tone+'.svg'),vector)
    for (const file of ['gcode-'+tone,'v2-GCODE-horizontal-'+tone,'gcode-logo-'+alias]) {
      await writeFile(join(assets,file+'.png'),png)
    }
  }
}

// Stop Studio before changing the persistent brand. Never rewrite prior releases.
export async function activateCorte(root, expectedHash) {
  const bytes = await readFile(join(root,'assets/gcode-logo-color.png'))
  if (hash(bytes)!==expectedHash) throw Error('El logo no coincide con el maestro')
  const marketing = await new Marketing(root).init()
  const prior = marketing.data.brands.find(b=>b.id==='gcode')
  if (!prior) throw Error('Falta la marca GCODE')
  const previous = marketing.data.assets.find(a=>a.id===prior.logo_resource_id)
  if (previous?.hash===expectedHash) return
  const logo = await marketing.upload({brand_id:'gcode',name:'GCODE · Corte 03',
    filename:'gcode-logo-color.png',rights_confirmed:true,rights:'Identidad corporativa oficial de GCODE'},
    bytes,'gcode-corte')
  await marketing.saveBrand({...prior,logo_resource_id:logo.id},'gcode-corte')
}
