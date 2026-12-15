"""Prepare reviewed clips inside Studio; never alters the original recordings.
Usage: python3 tools/prepare-tutorial-clips.py /path/to/Tutoriales
Output: .studio-state/tutorial-import (not committed). No external requests.
"""
import json,subprocess,hashlib,sys
from pathlib import Path
root=Path(__file__).resolve().parents[1]; source=Path(sys.argv[1]); out=root/'.studio-state/tutorial-import';out.mkdir(parents=True,exist_ok=True)
spec=json.loads((root/'editorial/tutorial-curation.json').read_text())
inventory=[]
for module in ['POS','Inventario','Ventas','Contabilidad','Nomina']:
 for folder in sorted((source/module).iterdir()):
  if not folder.is_dir() or not (folder/'sin_intro.mp4').exists():continue
  inventory.append({'source':str((folder/'sin_intro.mp4').relative_to(source)),'status':'not-reviewed','marks_available':(folder/'marcas.json').exists()})
for topic in spec['topics']:
 for i,s in enumerate(topic['shots']):
  path=source/s['source']; digest=hashlib.sha256(path.read_bytes()).hexdigest()
  if s.get('expected_source_sha256') != digest:raise ValueError('Original changed or unreviewed: '+s['source']+'; review before importing')
  info=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration:stream=codec_type,width,height','-of','json',str(path)]));v=next(v for v in info['streams'] if v['codec_type']=='video')
  x,y,w,h=s['crop'];assert 0<=s['start']<s['end']<=float(info['format']['duration']);assert x>=0 and y>=0 and x+w<=v['width'] and y+h<=v['height']
  key=hashlib.sha256(json.dumps([digest,s['start'],s['end'],s['crop'],s.get('redactions',[]),s.get('panels',[]),'accurate-v2'],sort_keys=True).encode()).hexdigest()[:24];dest=out/(key+'.mp4')
  trim=f"fps=30,trim=start={s['start']}:end={s['end']},setpts=PTS-STARTPTS"
  redact=','.join(f'drawbox=x={a}:y={b}:w={c}:h={d}:color=white:t=fill' for a,b,c,d in s.get('redactions',[]))
  panels=s.get('panels',[])
  if panels:
   for a,b,c,d in panels:assert a>=0 and b>=0 and a+c<=v['width'] and b+d<=v['height']
   filters=trim+',split='+str(len(panels))+''.join(f'[s{k}]' for k in range(len(panels)))+';'+ ';'.join(f'[s{k}]crop={c}:{d}:{a}:{b}[p{k}]' for k,(a,b,c,d) in enumerate(panels))+';'+''.join(f'[p{k}]' for k in range(len(panels)))+f'vstack=inputs={len(panels)}'+(','+redact if redact else '')+'[out]'
   vf=['-filter_complex',filters,'-map','[out]']
  else:vf=['-vf',trim+f',crop={w}:{h}:{x}:{y}'+(','+redact if redact else '')]
  if not dest.exists():subprocess.run(['ffmpeg','-nostdin','-v','error','-y','-i',str(path),'-an',*vf,'-c:v','libx264','-crf','19','-pix_fmt','yuv420p','-movflags','+faststart',str(dest)],check=True)
  measured=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','json',str(dest)]))
  assert abs(float(measured['format']['duration'])-(s['end']-s['start']))<.1, 'Clip duration mismatch'
  s.update(source_sha256=digest,source_width=v['width'],source_height=v['height'],duration=s['end']-s['start'],clip_sha256=hashlib.sha256(dest.read_bytes()).hexdigest(),filename=dest.name)
  for sec in [0,(s['end']-s['start'])/2,s['end']-s['start']-.1]:
   subprocess.run(['ffmpeg','-nostdin','-v','error','-y','-ss',str(sec),'-i',str(dest),'-frames:v','1',str(out/f"{topic['id']}-{i}-{sec:.1f}.jpg")],check=True)
  for row in inventory:
   if row['source']==s['source']:row['status']='selected-clips-only'
(out/'manifest.json').write_text(json.dumps(spec,ensure_ascii=False,indent=2));(out/'inventory.json').write_text(json.dumps(inventory,ensure_ascii=False,indent=2))
print(json.dumps({'topics':len(spec['topics']),'clips':sum(len(t['shots']) for t in spec['topics']),'inventory':len(inventory),'output':str(out)}))
