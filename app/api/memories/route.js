import fs from 'node:fs';
import path from 'node:path';

export const dynamic = 'force-static'; // the list is made at each deploy

export function GET() {
  const dir = path.join(process.cwd(), 'public', 'memories');
  const info = path.join(dir, 'captions.json');
  const notes = fs.existsSync(info) ? JSON.parse(fs.readFileSync(info, 'utf8')) : {};
  const files = fs.readdirSync(dir).filter(f => /\.(jpe?g|png|webp|gif)$/i.test(f)).sort();
  return Response.json(files.map(f => ({ ...notes[f], src: '/memories/' + encodeURIComponent(f) })));
}
