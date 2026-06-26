# Stitch Portfolio Refresh 实现计划

> **For agentic workers:** 本计划直接执行，无需子代理。

**Goal:** 改造首页 Hero 区 + projects 嵌入响应式设计作品

**Architecture:** 在现有 index.html 的 Three.js 星场中央添加史迪奇背景图 + 高级动效；在 projects.html 新增项目入口并嵌入响应式设计站点

**Tech Stack:** HTML/CSS/JS + Three.js + CSS Animations

---

### Task 1: 首页 Hero — 添加史迪奇背景图 + 高级动效

**Files:**
- Modify: `index.html` — 添加图片容器和动效脚本
- Modify: `css/style.css` — 添加 Hero 图片样式和动画
- Modify: `js/main.js` — 添加鼠标视差交互

**步骤：**

- [ ] **Step 1: CSS — 添加史迪奇角色样式**
  在 `css/style.css` 末尾添加：
  - `.hero-stitch` 容器样式（居中定位、z-index）
  - `.hero-stitch img` 图片样式（圆形裁剪、边框光晕）
  - `.hero-stitch--glow` 呼吸光晕关键帧动画
  - `.hero-stitch--enter` 入场动画（fadeIn + scaleUp）

- [ ] **Step 2: HTML — 在 index.html 中添加图片**
  在 Three.js webgl 容器上方/旁边添加 `<div class="hero-stitch"><img src="史迪奇背景图.png" alt="史迪奇"></div>`

- [ ] **Step 3: JS — 增强鼠标视差交互**
  在 `js/main.js` 中添加史迪奇图片的鼠标跟随效果

---

### Task 2: Projects 页 — 新增响应式设计项目嵌入

**Files:**
- Modify: `projects.html` — 添加新项目入口和嵌入模态框
- Modify: `css/style.css` — 添加嵌入预览样式
- (可选) 创建 `assets/preview/responsive.html` 或直接用 iframe

**步骤：**

- [ ] **Step 1: HTML — 在 projects-list 中添加第四个项目**
  添加"响应式网站设计"入口卡片

- [ ] **Step 2: HTML — 添加嵌入预览模态框**
  点击后全屏/弹窗展示 响应式界面设计/index.html

- [ ] **Step 3: CSS — 添加嵌入样式**
  全屏模态、iframe 响应式适配、关闭按钮

---

### Task 3: 测试和微调

- [ ] 测试首页动效是否流畅
- [ ] 测试 projects 嵌入是否正常
- [ ] 提交代码
