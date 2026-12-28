import { mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';

// Create a fresh, local-only reproduction. Never overwrite existing files.
const root = 'fixture';
if (existsSync(root)) throw new Error('fixture already exists; use a fresh checkout');
const write = (file, contents) => {
  const path = join(root, file);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, contents, { flag: 'wx' });
};
write('package.json', JSON.stringify({
  name: 'metadata-title-reproduction', version: '1.0.0', private: true,
  scripts: { build: 'next build --webpack' },
  dependencies: { next: '16.6.0-canary.38', react: '19.3.1', 'react-dom': '19.3.1' }
}, null, 2) + '\n');
write('next.config.mjs', "export default {output:'export'};\n");
write('app/layout.js', "export const metadata={title:{default:'Demo',template:'%s | Demo'}};\nexport default function Layout({children}){return <html lang=\"en\"><body>{children}</body></html>}\n");
write('app/page.js', 'export default function Home(){return <main>Demo</main>}\n');
for (const [route, title] of [['control','Sales $100'], ['deals','Deals $$'], ['stocks','Stocks $& Co']]) {
  write('app/' + route + '/page.js', 'export const metadata={title:' + JSON.stringify(title) + '};\nexport default function Page(){return <main>Demo</main>}\n');
}
console.log('Created fixture. Run: cd fixture, npm install, npm run build.');
