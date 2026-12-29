// dist/ = the landing page and, in app/, the installable app. Both are served under the path in app/brand.json.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cpSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const dist = join(root, 'dist');
const { path: base } = JSON.parse(readFileSync(join(root, 'app/brand.json'), 'utf8'));
const run = (command, args, cwd) => execFileSync(command, args, { cwd, stdio: 'inherit' });

rmSync(dist, { recursive: true, force: true });
run('npx', ['vite', 'build', 'site'], root);
run('npx', ['expo', 'export', '--platform', 'web', '--clear'], join(root, 'app'));
cpSync(join(root, 'app/dist'), join(dist, 'app'), { recursive: true });
rmSync(join(dist, 'app/metadata.json'), { force: true });
const home = join(dist, 'app/index.html');
writeFileSync(home, readFileSync(home, 'utf8').replaceAll('__BASE__', base));

// List every app file in the service worker, so the app opens with no signal.
const files = readdirSync(join(dist, 'app'), { recursive: true, withFileTypes: true })
  .filter((f) => f.isFile() && f.name !== 'index.html')
  .map((f) => join(f.parentPath, f.name));
const hash = createHash('sha256');
for (const file of [join(dist, 'app/index.html'), ...files]) hash.update(file).update(readFileSync(file));
const urls = [`${base}/app/`, ...files.map((f) => `${base}/` + relative(dist, f).replaceAll('\\', '/'))];
const worker = readFileSync(join(root, 'scripts/sw.js'), 'utf8')
  .replace('__BASE__', base)
  .replace('__VERSION__', hash.digest('hex').slice(0, 12))
  .replace("['__FILES__']", JSON.stringify(urls));
writeFileSync(join(dist, 'app/sw.js'), worker);
console.log(`dist/ is ready. ${urls.length} files work offline.`);
