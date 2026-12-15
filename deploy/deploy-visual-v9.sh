#!/bin/sh
# Code/config upgrade; does not publish or change the calendar's authorization.
set -eu
cd /root/gcode-studio
release=releases/visual-upgrade-20261210
stamp=$(date -u +%Y%m%dT%H%M%SZ)
backup="backups/visual-v9-$stamp"
mkdir -p "$backup"
check_queue() {
 python3 - <<'PY'
import json
from pathlib import Path
for folder,states in [('jobs',('running','queued')),('image-lines/jobs',('queued','requesting','composing'))]:
 for p in Path('data/state',folder).glob('*/job.json'):
  if json.loads(p.read_text()).get('status') in states: raise SystemExit('Hay producción activa; no se interrumpió.')
for folder in ['automation','software-automation']:
 p=Path('data/state',folder,'state.json')
 if p.exists() and any(s.get('status')=='requesting' for s in json.loads(p.read_text()).get('slots',[])):raise SystemExit('Hay una solicitud activa; espera a que termine.')
PY
}
check_queue
docker image inspect gcode-studio:visual-v9 >/dev/null
cp -p deploy/compose.yaml "$backup/compose.yaml"
cp -p data/state/marketing/state.json "$backup/marketing.json"
cp -p data/state/image-lines/lines.json "$backup/lines.json"
cp -p data/state/image-lines/settings.json "$backup/settings.json"
tar -czf "$backup/code.tar.gz" -C app --exclude=node_modules --exclude=.git --exclude=.studio-state --exclude=assets --exclude=voz --exclude=feed/brand --exclude=feed/photos .
docker inspect gcode-studio --format '{{.Image}}' > "$backup/previous-image.txt"
rollback() {
 docker compose -f deploy/compose.yaml stop -t 120 studio || true
 cp -p "$backup/compose.yaml" deploy/compose.yaml
 cp -p "$backup/marketing.json" data/state/marketing/state.json
 cp -p "$backup/lines.json" data/state/image-lines/lines.json
 cp -p "$backup/settings.json" data/state/image-lines/settings.json
 tar -xzf "$backup/code.tar.gz" -C app
 docker compose -f deploy/compose.yaml up -d --no-build --force-recreate studio
 echo "Rollback aplicado: $backup"
}
docker compose -f deploy/compose.yaml stop -t 120 studio
if ! check_queue; then docker compose -f deploy/compose.yaml start studio; exit 1; fi
trap 'rollback' EXIT
docker run --rm --volumes-from gcode-studio --env-file private/studio.env gcode-studio:visual-v9 node --input-type=module -e "import {configureRichVisual} from '/app/deploy/configure-rich-visual.mjs'; await configureRichVisual(); console.log('Identidad y referencias visuales configuradas');"
tar -xzf releases/visual-upgrade-20261210.tar.gz -C app
python3 - <<'PY'
from pathlib import Path
import re
p=Path('deploy/compose.yaml');s=p.read_text();s,n=re.subn(r'(?m)^    image: gcode-studio:[^\n]+$', '    image: gcode-studio:visual-v9', s)
if n!=1:raise SystemExit('No se identificó una única imagen de Studio')
p.write_text(s)
PY
docker compose -f deploy/compose.yaml up -d --no-build --force-recreate studio
for n in 1 2 3 4 5 6 7 8 9 10 11 12; do
 if docker exec gcode-studio node -e "fetch('http://127.0.0.1:4173/login').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"; then
  trap - EXIT
  echo "Studio visual v9 desplegado. Respaldo: $backup"
  exit 0
 fi
 sleep 2
done
exit 1
