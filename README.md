# 春日印刷所 · Spring Print Studio

把春天，印成一张手机壁纸。

臻辉班 2026 春日主题的互动印刷页面：选择纸张、抽一句春日寄语、写下名字，生成一张可以保存和分享的高清壁纸。

![预览](public/screenshot.png)

## 体验

- **主题纸张**：春水、桃夭、初山、烟雨
- **春日寄语**：10 条中外文学摘句
- **实时纸样**：选纸、换句、输入署名都会即时更新
- **高清输出**：生成 1080 × 2365 PNG
- **下载链路**：保存图片 / 系统分享 / 再印一张
- **本地生成**：不上传名字，不需要登录，不依赖后端

## 设计

整体方向是「春日印刷所」：

- 米白纸张、墨绿文字、印章红
- 中文衬线标题 + 等宽英文标签
- 双层纸张叠放、轻微纸纹和油墨边缘
- 桌面双栏：纸样 / 印刷控制台
- 手机端自然滚动，预览、选纸、署名、打印依次展开

## 性能

这次同时重做了资源链路：

- 原 9.5MB TTF 字体不再进入首屏（使用系统中文字体）
- 背景 PNG 转 WebP，并额外生成主题小图
- 诗句 PNG 转透明 WebP
- 移除 html2canvas，改用原生 Canvas 合成
- 首屏只加载当前纸张和当前诗句
- 首次加载资源约 **300KB 级别**，不需要等待大字体下载

## 目录结构

```text
public/
├── index.html
├── styles.css
├── app.js
├── _headers
├── screenshot.png
└── assets/
    ├── bg-*.webp
    ├── bg-*-thumb.webp
    └── quote-*.webp

source-assets/        # 原始 PNG / TTF / 旧版源码，不参与部署
├── index.original.html
├── 字制区喜脉喜欢体.ttf
├── 0-背景-*.png
└── sentence-*.png
```

## 本地运行

```bash
python -m http.server 8800
```

打开 `http://127.0.0.1:8800/`。

## 部署

Cloudflare Pages 项目：

- 项目名：`zhenhui-to-print-spring`
- 部署目录：`public`
- 无 build command
- 资源缓存由 `public/_headers` 控制

旧的 Vercel 自定义域名 `print-spring.cicily.top` 不在此次 Cloudflare 直传范围内，需要单独在 Vercel 重新部署。

## 版权

- 原始春日背景、诗句图与字体素材来自原项目，保留在 `source-assets/`。
- 页面与下载链路改造代码由本项目维护。
- 原项目采用 MIT License，详见 [LICENSE](./LICENSE)。
