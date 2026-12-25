import fs from 'node:fs';
import path from 'node:path';

export const dynamic = 'force-static'; // the list is made at each deploy

export function GET() {
  const dir = path.join(process.cwd(), 'public', 'memories');
  const files = fs.readdirSync(dir).filter(f => /\.(jpe?g|png|webp|gif)$/i.test(f));
  return Response.json(files.sort().map(f => '/memories/' + encodeURIComponent(f)));
}
