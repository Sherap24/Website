/**
 * Rebuilds the museum's rooms: floor plan → Blender → light → files in public/museum/rooms.
 * Run it after changing a room, a frame's size or a room's name. See README.md in this folder.
 *
 *   node scripts/museum/run.mjs           about half an hour on four cores
 *   node scripts/museum/run.mjs --draft   a few minutes, for trying things out
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..', '..');
const work = join(tmpdir(), 'asahi-museum');
const python = process.env.MUSEUM_PYTHON ?? 'python3';
const draft = process.argv.includes('--draft');
const run = (cmd, args) => execFileSync(cmd, args, { cwd: root, stdio: ['ignore', 'pipe', 'inherit'], maxBuffer: 1e8 }).toString();

rmSync(work, { recursive: true, force: true });
mkdirSync(work);
const plan = join(work, 'plan.json');
const bundled = join(work, 'plan.cjs');
run('npx', ['--yes', 'esbuild', join(here, 'plan.ts'), '--bundle', '--platform=node', `--alias:@=${join(root, 'src')}`, `--outfile=${bundled}`, '--log-level=error']);
writeFileSync(plan, run('node', [bundled]));
const raw = join(work, 'light');
console.log(run(python, [join(here, 'bake.py'), plan, raw, ...(draft ? ['768', '24'] : ['2048', '32'])]));
run(python, [join(here, 'denoise.py'), raw]);
run(python, [join(here, 'encode.py'), raw, join(root, 'public', 'museum', 'rooms'), plan]);
