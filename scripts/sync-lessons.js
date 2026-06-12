// 把 src/lessons/ 的课程代码复制到 public/lessons/
// （playground 通过 fetch /lessons/xx.js 读取原始未转换代码，必须保持同步）
// 用法：npm run sync:lessons
import { existsSync, mkdirSync, copyFileSync, readdirSync, statSync } from 'fs';
import { join, dirname, basename } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, '..');
const src = join(root, 'src', 'lessons');
const dst = join(root, 'public', 'lessons');

if (!existsSync(src)) {
  console.error('❌ src/lessons 不存在');
  process.exit(1);
}

mkdirSync(dst, { recursive: true });

let count = 0;
for (const file of readdirSync(src)) {
  if (file.endsWith('.js')) {
    copyFileSync(join(src, file), join(dst, file));
    count++;
  }
}
console.log(`✅ 已同步 ${count} 个课程文件到 public/lessons/`);
