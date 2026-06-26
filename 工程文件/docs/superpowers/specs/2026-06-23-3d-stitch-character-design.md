# 3D 平滑卡通史迪奇 — 巨型角色设计

## 概述

在网站首页、About 和 Projects 三个页面的首屏中央，放置一个由 Three.js 几何体构建的大型 3D 史迪奇角色，替代现有的粒子头部背景，采用平滑卡通风（Smooth Cartoon），配合细腻光照和鼠标交互。

---

## 1. 角色构造

使用 Three.js 基础几何体拼接，所有网格使用 `MeshPhysicalMaterial` 实现平滑着色。

### 身体部位分解

| 部位 | 几何体 | 缩放/变形 | 颜色 |
|------|--------|-----------|------|
| 头部 | SphereGeometry | Y轴压缩 0.9，Z轴压缩 0.85 | #6BB5E0 史迪奇蓝 |
| 左耳 | SphereGeometry 压扁 | X拉伸 1.5，Y压缩 0.2，Z拉伸 0.6，旋转 -30° | 外侧 #5AA5D0 / 内侧 #E890A0 粉 |
| 右耳 | 同上镜像 | X拉伸 1.5，Y压缩 0.2，Z拉伸 0.6，旋转 30° | 外侧 #5AA5D0 / 内侧 #E890A0 粉 |
| 左眼白 | SphereGeometry | 大球，黑色 | #000000 |
| 右眼白 | SphereGeometry | 大球，黑色 | #000000 |
| 左瞳孔 | SphereGeometry | 小球浮在眼白表面 | #111111 |
| 右瞳孔 | SphereGeometry | 小球浮在眼白表面 | #111111 |
| 眼高光 | SphereGeometry | 极小白色球 | #FFFFFF |
| 鼻子 | SphereGeometry | 椭圆压扁 | #2A4A60 深色 |
| 嘴巴 | TorusGeometry 弧段 | 半圆弧 | #1A3A50 深线 |
| 身体 | CylinderGeometry 或胶囊 | 上窄下宽 | #6BB5E0 |
| 肚皮 | SphereGeometry 压扁 | 贴在身体前方 | #A3D9F7 浅蓝 |
| 左臂 | CylinderGeometry | 短圆柱 | #5AA5D0 |
| 右臂 | CylinderGeometry | 短圆柱 | #5AA5D0 |
| 左手 | SphereGeometry | 小球 | #5AA5D0 |
| 右手 | SphereGeometry | 小球 | #5AA5D0 |
| 左腿 | CylinderGeometry | 短粗 | #3A7CA5 深蓝 |
| 右腿 | CylinderGeometry | 短粗 | #3A7CA5 深蓝 |
| 左脚 | SphereGeometry 压扁 | 椭圆 | #3A7CA5 |
| 右脚 | SphereGeometry 压扁 | 椭圆 | #3A7CA5 |
| 天线 | CylinderGeometry + Sphere | 头顶小圆柱+球 | #6BB5E0 |

### 分组结构

```
scene
├── starField (现有 Three.js 星场)
├── stitchGroup (整体容器)
│   ├── bodyGroup (躯干: 身体 + 肚皮)
│   ├── headGroup (头部 + 鼻子 + 嘴)
│   ├── leftEarGroup / rightEarGroup
│   ├── leftEyeGroup / rightEyeGroup
│   │   ├── eyeWhite (黑眼白)
│   │   ├── pupil (瞳孔)
│   │   └── highlight (高光)
│   ├── leftArmGroup / rightArmGroup
│   ├── leftLegGroup / rightLegGroup
│   └── antennaGroup
```

### 材质参数

```js
const bodyMaterial = new THREE.MeshPhysicalMaterial({
  color: 0x6BB5E0,
  roughness: 0.35,
  metalness: 0.05,
  clearcoat: 0.1,
  clearcoatRoughness: 0.4,
});

const eyeWhiteMaterial = new THREE.MeshPhysicalMaterial({
  color: 0x000000,
  roughness: 0.1,
  metalness: 0.8, // 黑亮光泽
});
```

---

## 2. 光照系统

四灯方案在黑色背景上塑造立体感：

| 灯光类型 | 位置 (相对角色) | 颜色 | 强度 | 作用 |
|---------|----------------|------|------|------|
| AmbientLight | — | #222233 | 0.3 | 基础照亮 |
| DirectionalLight (主光) | (3, 4, 5) 右上后方 | #FFEEDD 暖白 | 1.2 | 塑造主要体积 |
| DirectionalLight (补光) | (-3, 1, 3) 左前 | #6BB5E0 冷蓝 | 0.5 | 补充暗部细节 |
| DirectionalLight (轮廓光) | (-1, 2, -5) 背后 | #A3D9F7 浅蓝 | 0.8 | 边缘发光 |

效果：史迪奇在黑色背景上有明显的蓝色边缘轮廓光和暖色主光，立体感强。

---

## 3. 交互设计

### 3.1 鼠标追踪旋转

```
鼠标水平位置 → stitchGroup.rotation.y (映射范围: -0.4 ~ 0.4 rad)
鼠标垂直位置 → stitchGroup.rotation.x (映射范围: -0.15 ~ 0.15 rad)
```

使用 lerp 平滑插值，跟随自然不突兀。

### 3.2 眼睛追踪

```
鼠标位置 → 瞳孔位置偏移 (限制在眼白半径 60% 范围内)
左右瞳孔同步移动
高光保持固定在瞳孔上方
```

### 3.3 点击反应

点击史迪奇时触发一个跳跃/弹跳动画：
- 身体上弹 → 落下 → 挤压拉伸 squash & stretch
- 耳朵跟着晃动
- 持续约 0.6 秒

### 3.4 空闲动画循环

| 动画 | 实现方式 | 周期 |
|------|---------|------|
| 呼吸浮动 | bodyGroup.position.y 正弦波动 (±0.05) | 2s 周期 |
| 轻微旋转 | stitchGroup.rotation.z 正弦摆动 (±0.02) | 4s 周期 |
| 眨眼 | 瞳孔 Mesh 快速缩放 Y (1→0.1→1) | 随机 3~6s |
| 耳朵微动 | ear.rotation.z 小幅摆动 | 随机 5~8s |
| 身体微摆 | bodyGroup.rotation.x 摆动 | 3s 周期 |

---

## 4. 页面集成

### 首页 (index.html)

```
┌──────────────────────────┐
│  [Header 导航栏]          │
│                          │
│       ✦ 星场背景 ✦        │
│                          │
│      ┌──────────┐        │
│      │ 3D 史迪奇 │        │  ← 占据画面中央 70% 高度
│      │  旋转/交互 │        │
│      └──────────┘        │
│   OHANA MEANS FAMILY      │  ← 叠加文字
│   Experiment 626          │
│                          │
│       [SCROLL]            │
└──────────────────────────┘
```

### About 页面

```
首屏: 3D 史迪奇作为英雄区，类似首页
滚动后: 内容区域淡入，史迪奇逐渐模糊/缩小退为背景
```

### Projects 页面

```
首屏: 3D 史迪奇在背景中/左侧旋转
项目列表在右侧/上层叠加显示
选择项目时史迪奇做小反应
```

---

## 5. 技术栈与文件结构

### 新增文件
- `js/stitch-3d-model.js` — Stitch3DCharacter 类：构建角色、管理动画、处理交互

### 修改文件
- `js/main.js` — 引入并使用 Stitch3DCharacter，替换现有的粒子头部构建逻辑
- `index.html` — 确保 #webgl 容器存在并为全屏背景
- `about.html` — 同样引入 main.js (含 3D 场景)
- `projects.html` — 同样引入 main.js
- `css/style.css` — 可能需要微调 #webgl 容器样式

### 依赖

```
Three.js (已存在) → MeshPhysicalMaterial, DirectionalLight, AmbientLight
ES Module (已存在) → import/export 方式
```

### 保持现有功能
- ✅ 背景星场 (starField) 继续保留，史迪奇在星场前面
- ✅ 像素行走彩蛋 (底部行走的像素史迪奇) 保留
- ✅ 首页 intro 动画保留，intro 结束后 3D 史迪奇才出现
- ✅ Header/Footer 不变

---

## 6. 性能考虑

- 全部使用基础几何体（SphereGeometry × ~15, CylinderGeometry × ~8），顶点数极少
- 相比现有的 4000 粒子头部 + 散射计算，性能反而更好
- 移动端降低阴影质量和材质复杂度

---

## 7. 成功标准

- [ ] 3D 史迪奇在三个页面上均正常显示
- [ ] 鼠标移动时角色流畅跟随
- [ ] 空闲动画自然不突兀
- [ ] 眼睛追踪正常工作
- [ ] 点击跳跃反应
- [ ] 页面滚动时角色行为正常
- [ ] 在深色背景上光照效果立体感强
- [ ] 不影响页面其他功能（导航、项目列表等）
