# Three.js 学习手册

> 一套由浅入深、边学边做的 Three.js 实战课程。每一课都是**可独立运行**的最小示例，配有详细注释与右侧知识点面板。

## 🚀 快速开始

```bash
git clone <repo>
cd learn-threejs
npm install         # 安装依赖
npm run setup       # 同步课程到 public/lessons/（playground 需要读取）
npm run dev         # 启动开发服务器，访问 http://localhost:5555/
```

> 默认 dev 端口是 **5555**（见 `vite.config.js`）。

### 脚本命令

| 命令 | 说明 |
|------|------|
| `npm run dev` | 启动 Vite 开发服务器（默认端口 5555） |
| `npm run build` | 打包到 `dist/` |
| `npm run setup` | 同步 `src/lessons/` → `public/lessons/`（playground 读取用） |
| `npm run sync:lessons` | 同上 |
| `npm run sync:three` | 把 **完整** three.js addons（300+ 文件）从 `node_modules` 同步到 `public/lib/three/jsm/`，仅当需要使用本项目未内置的 addons 时运行 |

### 仓库布局要点

- `public/lib/three/three.module.js`、`public/lib/cannon-es.js` —— 第三方库，**直接提交**到仓库
- `public/lib/three/jsm/` —— **只提交教学用到的 11 个文件**（`OrbitControls` + 后期处理相关）。完整 jsm 在 `node_modules` 里，通过 `npm run sync:three` 按需同步
- `public/lessons/` —— playground 用到的**未转换**课程代码副本（Vite 不会改写 `public/`）

## 📚 课程目录

### 🔧 代码试练场
| # | 主题 | 说明 |
|---|------|------|
| ⚡ | [在线代码编辑器](playground.html) | 左侧实时预览 + 右侧 Monaco (VS Code) 编辑代码，支持 12 课一键切换、本地自动保存、Ctrl+Enter 运行 |

### 🌱 入门基础
| # | 主题 | 关键 API |
|---|------|---------|
| 01 | 第一个 3D 场景 | `Scene` / `Camera` / `Renderer` / `Mesh` |
| 02 | 几何体大全 | `Box/Sphere/Torus/...Geometry` |
| 03 | 材质与光照 | `MeshStandardMaterial` / `DirectionalLight` |

### 🎮 交互控制
| # | 主题 | 关键 API |
|---|------|---------|
| 04 | OrbitControls | 鼠标轨道相机 |
| 05 | 动画与时钟 | `Clock` / `delta` / `sin` |

### 🎨 视觉进阶
| # | 主题 | 关键 API |
|---|------|---------|
| 06 | 纹理与贴图 | `TextureLoader` / `CanvasTexture` |
| 07 | 加载模型 | `GLTFLoader` / 程序化建模 |
| 08 | 粒子系统 | `Points` / `BufferGeometry` |
| 09 | 自定义 Shader | `ShaderMaterial` / GLSL |
| 10 | 后期处理 | `EffectComposer` / `UnrealBloomPass` |

### 🏆 综合实战
| # | 主题 | 关键 API |
|---|------|---------|
| 11 | 物理模拟 | `cannon-es` |
| 12 | 综合：太阳系 | 全部综合运用 |

## 🗂️ 目录结构

```
learn-threejs/
├── index.html              # 课程导航首页
├── playground.html         # 🔧 在线代码试练场
├── src/
│   ├── common.js           # 共用工具：createScene / addDefaultLights / startRenderLoop
│   ├── style.css           # 全局样式
│   ├── playground.js       # 试练场主逻辑
│   ├── playground/
│   │   ├── common-shim.js  # iframe 中使用的 common.js 镜像
│   │   └── playground.css  # 试练场样式
│   └── lessons/
│       ├── 01-basic-scene.{html,js}
│       ├── 02-geometries.{html,js}
│       ├── ... (共 12 课)
└── package.json
```

## 💡 学习建议

1. **按顺序学** —— 每节课都建立在前几节之上。
2. **边看边改** —— 修改参数、颜色、几何体形状，观察效果。
3. **打开控制台** —— 每节课都把关键对象暴露到 `window`，可在控制台直接调试。
4. **完成挑战** —— 每节课右侧"你应该看到 / 练习"区域都给出了动手建议。
