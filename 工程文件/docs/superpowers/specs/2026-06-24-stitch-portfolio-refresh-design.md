---
name: stitch-portfolio-refresh
description: 史迪奇作品集改造 — 首页 Hero 替换 + projects 嵌入响应式设计作品
metadata:
  type: project
---

# 史迪奇作品集改造设计

## 概述
基于现有 Stitch Portfolio 网站，改造首页 Hero 区并更新 projects 页面。

## 改动清单

### 1. 首页 Hero 区 (`index.html`)
- **替换**：在 Three.js 星场中央添加 `史迪奇背景图.png` 作为主视觉
- **动效**：高级入场动画（淡入+缩放）+ 鼠标悬浮视差 + 呼吸光晕脉冲
- **保留**：Three.js 星场、OHANA MEANS FAMILY 标题、导航栏、Loader

### 2. 作品集页 (`projects.html`)
- **新增**：在现有三类作品之上添加"响应式网站设计"项目入口
- **嵌入预览**：点击后通过 iframe/modal 直接展示 响应式界面设计/index.html 的实际效果
- **保留**：原有的 UI设计、动效设计、品牌视觉三类目

### 3. 其他
- `playground.html`：保留，等待用户提供图片后补充
- `about.html`、`contact.html`：保持不变

## 实现顺序
1. 首页 Hero 区改造（图片+动效）
2. projects.html 新增嵌入项目
3. 整体视觉微调
