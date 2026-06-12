// ============================================================
// 代码试练场 Playground
// 左：iframe 实时预览  右：Monaco (VS Code) 编辑器
// ============================================================

const LESSONS = [
  { id: '01-basic-scene',        name: '01 - 第一个 3D 场景' },
  { id: '02-geometries',         name: '02 - 几何体大全' },
  { id: '03-materials-lights',   name: '03 - 材质与光照' },
  { id: '04-orbit-controls',     name: '04 - OrbitControls 相机' },
  { id: '05-animation-clock',    name: '05 - 动画与时钟' },
  { id: '06-textures',           name: '06 - 纹理与贴图' },
  { id: '07-gltf-loader',        name: '07 - 加载模型' },
  { id: '08-particles',          name: '08 - 粒子系统' },
  { id: '09-shaders',            name: '09 - 自定义着色器' },
  { id: '10-postprocessing',     name: '10 - 后期处理' },
  { id: '11-physics',            name: '11 - 物理模拟' },
  { id: '12-final-scene',        name: '12 - 综合：太阳系' },
];

// ========== DOM ==========
const statusEl     = document.getElementById('status');
const selectEl     = document.getElementById('lesson-select');
const runBtn       = document.getElementById('run-btn');
const resetBtn     = document.getElementById('reset-btn');
const formatBtn    = document.getElementById('format-btn');
const previewFrame = document.getElementById('preview');

// ========== 课程下拉框 ==========
LESSONS.forEach((l) => {
  const opt = document.createElement('option');
  opt.value = l.id;
  opt.textContent = l.name;
  selectEl.appendChild(opt);
});

// ========== 等待 Monaco 加载（使用 IIFE 避免顶层 await）============
(async function main() {
const monaco = await window.__monacoReady;

// 自定义主题：与项目整体风格保持一致
monaco.editor.defineTheme('playground-dark', {
  base: 'vs-dark',
  inherit: true,
  rules: [
    { token: 'comment', foreground: '6a737d', fontStyle: 'italic' },
    { token: 'keyword', foreground: 'ff79c6' },
    { token: 'string',  foreground: 'f1fa8c' },
    { token: 'number',  foreground: 'bd93f9' },
  ],
  colors: {
    'editor.background':                '#0a0a14',
    'editor.foreground':                '#e4e4e7',
    'editor.lineHighlightBackground':   '#1a1a2a',
    'editorLineNumber.foreground':      '#52525b',
    'editorLineNumber.activeForeground':'#a1a1aa',
    'editorCursor.foreground':          '#00d2ff',
    'editor.selectionBackground':       '#3a7bd555',
  },
});

// ========== 创建编辑器 ==========
const editor = monaco.editor.create(document.getElementById('editor'), {
  value: '// 加载中...',
  language: 'javascript',
  theme: 'playground-dark',
  fontSize: 14,
  fontFamily: '"Cascadia Code", "Fira Code", Consolas, monospace',
  minimap: { enabled: true, scale: 1 },
  automaticLayout: true,
  tabSize: 2,
  scrollBeyondLastLine: false,
  smoothScrolling: true,
  cursorBlinking: 'smooth',
  renderLineHighlight: 'all',
  bracketPairColorization: { enabled: true },
  padding: { top: 12, bottom: 12 },
});

// ========== 状态栏 ==========
let statusTimer = null;
function setStatus(text, type = '') {
  statusEl.textContent = text;
  statusEl.className = 'pg-status' + (type ? ' ' + type : '');
  if (type === 'success') {
    clearTimeout(statusTimer);
    statusTimer = setTimeout(() => {
      if (statusEl.classList.contains('success')) {
        statusEl.textContent = '✅ 就绪';
      }
    }, 3000);
  }
}

// ========== 超时检测 ==========
let runTimer = null;
const RUN_TIMEOUT_MS = 10000;
function startRunTimer() {
  clearTimeout(runTimer);
  runTimer = setTimeout(() => {
    setStatus('⏱️ 运行超时（模块加载失败？）', 'error');
  }, RUN_TIMEOUT_MS);
}
function stopRunTimer() {
  clearTimeout(runTimer);
}

// ========== 加载课程代码 ==========
let currentLesson = null;

// 版本号：升级时清空旧的本地保存（避免 Vite 转换过的脏代码残留）
const PG_VERSION = 3;
(function migrateLocalStorage() {
  const v = localStorage.getItem('pg:version');
  if (v !== String(PG_VERSION)) {
    Object.keys(localStorage).forEach((k) => {
      if (k.startsWith('pg:') && k !== 'pg:version') localStorage.removeItem(k);
    });
    localStorage.setItem('pg:version', String(PG_VERSION));
  }
})();

// 关键：从 /lessons/（public 静态目录）读取，Vite 不会改写里面的 import
async function fetchLessonCode(id) {
  const res = await fetch(`/lessons/${id}.js`, { cache: 'no-store' });
  if (!res.ok) throw new Error(`加载课程失败: ${res.status}`);
  return await res.text();
}
async function loadLessonCode(id) {
  const key = `pg:${id}`;
  const saved = localStorage.getItem(key);
  if (saved !== null) return saved;
  return await fetchLessonCode(id);
}

async function switchLesson(id) {
  currentLesson = id;
  selectEl.value = id;
  setStatus('加载课程…', 'running');
  try {
    const code = await loadLessonCode(id);
    editor.setValue(code);
    runCode();
  } catch (e) {
    setStatus('❌ ' + e.message, 'error');
  }
}

// ========== 自动保存（防抖）============
let saveTimer = null;
function scheduleAutoSave() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    if (currentLesson) {
      localStorage.setItem(`pg:${currentLesson}`, editor.getValue());
    }
  }, 400);
}
editor.onDidChangeModelContent(() => {
  scheduleAutoSave();
  monaco.editor.setModelMarkers(editor.getModel(), 'playground', []);
});

// ========== 运行代码：POST 到 Vite 中间件，拿回 HTML 写入 iframe.srcdoc ==========
async function runCode() {
  if (!currentLesson) return;
  setStatus('▶ 运行中…', 'running');
  startRunTimer();
  const code = editor.getValue();
  try {
    const res = await fetch('/__pg-frame', {
      method: 'POST',
      headers: { 'Content-Type': 'application/javascript; charset=utf-8' },
      body: code,
    });
    if (!res.ok) {
      const text = await res.text().catch(() => '');
      throw new Error(`HTTP ${res.status} ${text}`);
    }
    const html = await res.text();
    previewFrame.srcdoc = html;
  } catch (e) {
    stopRunTimer();
    setStatus('❌ ' + e.message, 'error');
  }
}

// ========== 兜底：iframe 加载完成（未必成功）============
previewFrame.addEventListener('load', () => {
  // onload 早于 module 执行；这里只能作为辅助信号
  // 主要靠 postMessage 触发 success / error
});

// ========== 监听 iframe 消息 ==========
window.addEventListener('message', (e) => {
  if (!e.data || typeof e.data !== 'object') return;
  if (e.data.type === 'pg:ok') {
    stopRunTimer();
    setStatus('✅ 运行成功', 'success');
  } else if (e.data.type === 'pg:error') {
    stopRunTimer();
    setStatus('❌ ' + e.data.message, 'error');
  }
});

// ========== 按钮 ==========
runBtn.addEventListener('click', runCode);

resetBtn.addEventListener('click', async () => {
  if (!currentLesson) return;
  if (!confirm(`确定要重置「${currentLesson}」为初始代码吗？\n你的本地修改将丢失。`)) return;
  localStorage.removeItem(`pg:${currentLesson}`);
  try {
    const code = await fetchLessonCode(currentLesson);
    editor.setValue(code);
    runCode();
  } catch (e) {
    setStatus('❌ ' + e.message, 'error');
  }
});

formatBtn.addEventListener('click', () => {
  editor.getAction('editor.action.formatDocument')?.run();
});

selectEl.addEventListener('change', (e) => switchLesson(e.target.value));

// ========== 快捷键 ==========
editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, runCode);
editor.addCommand(monaco.KeyMod.Shift | monaco.KeyMod.Alt | monaco.KeyCode.KeyF, () => {
  editor.getAction('editor.action.formatDocument')?.run();
});

// ========== 启动 ==========
const urlParams = new URLSearchParams(location.search);
const initialLesson = urlParams.get('lesson') || LESSONS[0].id;
selectEl.value = initialLesson;
switchLesson(initialLesson);

// 把编辑器暴露到全局，便于调试
window.editor = editor;
window.monaco = monaco;
window.LESSONS = LESSONS;
window.switchLesson = switchLesson;

})();  // 结束 main() IIFE
