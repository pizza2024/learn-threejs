import { defineConfig } from 'vite';
import { resolve } from 'path';
import { readdirSync } from 'fs';

const lessonInputs = {};
const lessonsDir = resolve(__dirname, 'src/lessons');
for (const file of readdirSync(lessonsDir)) {
  if (file.endsWith('.html')) {
    lessonInputs[file.replace('.html', '')] = resolve(lessonsDir, file);
  }
}

/**
 * Playground iframe 中间件
 *
 * 问题背景：把 HTML 塞到 blob: URL 的 iframe 里时，Chrome 把 blob URL 当作
 * "opaque URL"，不允许用它作为 base URL 解析 importmap 里的相对路径，
 * 报 "blocked by a null value"。
 *
 * 解法：让 iframe 从真实的 dev server URL 加载（/__pg-frame），document URL
 * 就是普通的 http://localhost:5555/__pg-frame，importmap 解析正常。
 * 中间件根据 query 里的 code 动态返回 HTML。
 */
function playgroundFramePlugin() {
  return {
    name: 'playground-frame',
    configureServer(server) {
      server.middlewares.use('/__pg-frame', (req, res) => {
        // 收集 body（POST 时 body 是用户代码；GET 时 body 为空）
        const chunks = [];
        req.on('data', (c) => chunks.push(c));
        req.on('end', () => {
          try {
            const bodyStr = Buffer.concat(chunks).toString('utf8');
            let code = '';
            if (req.method === 'POST') {
              code = bodyStr;
            } else {
              code = decodeURIComponent(
                new URL(req.url, 'http://localhost').searchParams.get('code') || ''
              );
            }
            const origin = `http://${req.headers.host}`;

            const processed = code.replace(
              /from\s*['"]\.\.\/common\.js['"]/g,
              "from '/lib/playground-common.js'"
            );

            const importMap = JSON.stringify({
              imports: {
                "three":         `${origin}/lib/three/three.module.js`,
                "three/addons/": `${origin}/lib/three/jsm/`,
                "cannon-es":     `${origin}/lib/cannon-es.js`,
              },
            });

            const html = [
              '<!DOCTYPE html>',
              '<html lang="zh-CN">',
              '<head>',
              '<meta charset="UTF-8">',
              '<title>Preview</title>',
              '<style>',
              '  html, body { margin:0; height:100%; overflow:hidden; background:#0a0a14; font-family:system-ui; }',
              '  #canvas-container { width:100%; height:100%; }',
              '  #__err { position:fixed; top:8px; left:8px; right:8px; max-height:60%; overflow:auto; z-index:99999;',
              '           background:rgba(220,38,38,0.95); color:#fff; padding:12px 16px; border-radius:6px;',
              '           font:13px/1.5 ui-monospace,Consolas,monospace; white-space:pre-wrap; display:none; }',
              '</style>',
              `<script type="importmap">${importMap}</` + 'script>',
              '</head>',
              '<body>',
              '<div id="canvas-container"></div>',
              '<pre id="__err"></pre>',
              '<script type="module">',
              processed,
              '',
              'parent.postMessage({ type: "pg:ok" }, "*");',
              '</' + 'script>',
              '<script>',
              'window.addEventListener("error", function(e) {',
              '  var msg = e.message || String(e.error || "");',
              '  var stack = (e.error && e.error.stack) || "";',
              '  var box = document.getElementById("__err");',
              '  box.style.display = "block";',
              '  box.textContent = "❌ " + msg + "\\n" + stack;',
              '  parent.postMessage({ type: "pg:error", message: msg }, "*");',
              '});',
              'window.addEventListener("unhandledrejection", function(e) {',
              '  var r = e.reason;',
              '  var msg = (r && r.message) ? r.message : String(r);',
              '  var box = document.getElementById("__err");',
              '  box.style.display = "block";',
              '  box.textContent = "❌ " + msg + "\\n" + ((r && r.stack) || "");',
              '  parent.postMessage({ type: "pg:error", message: "Unhandled rejection: " + msg }, "*");',
              '});',
              '</' + 'script>',
              '</body>',
              '</html>',
            ].join('\n');

            res.setHeader('Content-Type', 'text/html; charset=utf-8');
            res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
            res.end(html);
          } catch (err) {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'text/plain; charset=utf-8');
            res.end('Playground frame error: ' + err.message);
          }
        });
        req.on('error', (err) => {
          res.statusCode = 500;
          res.end('Request error: ' + err.message);
        });
      });
    },
  };
}

export default defineConfig({
  plugins: [playgroundFramePlugin()],
  root: '.',
  server: {
    port: 5555,
    host: '0.0.0.0',
    open: '/index.html',
  },
  build: {
    outDir: 'dist',
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        playground: resolve(__dirname, 'playground.html'),
        ...lessonInputs,
      },
    },
  },
});
