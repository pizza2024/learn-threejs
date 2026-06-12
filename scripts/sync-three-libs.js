// 把 node_modules 里的完整 jsm addons 同步到 public/lib/three/jsm/
// 默认不执行（项目只提交精简版 jsm，需要完整 addons 时手动运行）。
// 用法：npm run sync:three
import { existsSync, mkdirSync, copyFileSync, readdirSync, statSync, rmSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, '..');
const src = join(root, 'node_modules', 'three', 'examples', 'jsm');
const dst = join(root, 'public', 'lib', 'three', 'jsm');

if (!existsSync(src)) {
  console.error('❌ node_modules/three/examples/jsm 不存在，请先 npm install');
  process.exit(1);
}

console.log('🗑️  清空 public/lib/three/jsm ...');
rmSync(dst, { recursive: true, force: true });
mkdirSync(dst, { recursive: true });

let count = 0;
function copyDir(s, d) {
  mkdirSync(d, { recursive: true });
  for (const entry of readdirSync(s)) {
    const sp = join(s, entry);
    const dp = join(d, entry);
    if (statSync(sp).isDirectory()) copyDir(sp, dp);
    else { copyFileSync(sp, dp); count++; }
  }
}
copyDir(src, dst);
console.log(`✅ 已同步 ${count} 个文件到 public/lib/three/jsm`);
