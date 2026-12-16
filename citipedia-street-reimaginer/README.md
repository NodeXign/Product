# CITIPEDIA 街道焕新 · ChatGPT Plugin

一览众山小CITIPEDIA。上传街景照片，在自己的 ChatGPT 中探索骑行友好绿色街道。提供四方案流程、提示词、合成场景对比演示及 Markdown／ZIP 试用包。

[在线试用](https://citipedia-street-reimaginer.vercel.app) · [安装指南](https://citipedia-street-reimaginer.vercel.app/install.html)

## 在 ChatGPT 使用（推荐）

朋友无需部署服务器：下载 [CITIPEDIA-Plugin.zip](https://citipedia-street-reimaginer.vercel.app/trial/CITIPEDIA-Plugin.zip)，打开 [ChatGPT Plugins](https://chatgpt.com/plugins) → Add → Upload plugin archive，上传后按提示创建／安装。包内含原绿色 Logo 与 reimagine-street 技能；没有私有 app ID、API Key 或 MCP 依赖。网页按钮仅导航，不代替用户确认。

**只返回文字时，在同一对话点击 ＋ → Create image，然后要求按上文编辑原图。** 2026-12-16 在发布者账号完成这条两步出图路径，实际结果在 public/samples/。不是“提示词工具本身会生成图片”，也不是所有账号都能无条件出图。

- Level 1：普通 ChatGPT 对话上传 Markdown + 原图。
- Level 2：上传插件 ZIP，长期保留自己的 CITIPEDIA 街道焕新。
- 现有云端工具继续兼容；照片仍留在 ChatGPT，服务只接收预设设计选项。

## 开发者自行托管（普通使用无需）

此仓库保留 Vercel 部署配置；手动导入 NodeXign/Product 时 Root Directory 为 citipedia-street-reimaginer。GitHub Pages 不运行 Node.js MCP。托管不会授予 ChatGPT 图片能力。

## 本地运行与验证

需要 Node.js 22。在本目录运行：

```sh
npm ci --ignore-scripts
npm test
npm start
```

打开 http://127.0.0.1:4318 。测试前自动生成下载包。手动构建使用 `npm run build`。

CLI 部署：

```sh
npx vercel login
npx vercel --prod
node test/verify-public.mjs https://你的正式域名
```

公开验收脚本不使用 cookie、token 或绕过保护的密钥，检查真实 SDK 握手、工具列表、四方案及公交约束、无效输入、实际下载链接、Logo 校验和 ZIP 格式。公开试用应使用匿名可访问的正式域名，预览部署可以继续受保护。

## 结构与部署配置

- api/mcp.mjs：无状态 Streamable HTTP MCP；/mcp 重写至 /api/mcp。
- lib/：三个只读工具，限定预设参数，不接受任意 URL／照片内容。
- public/：静态页面、原图与四张概念图、图中拖动对比。
- templates/CITIPEDIA-Trial.md：下载说明模板，构建时替换为本站域名。
- scripts/build-downloads.mjs：跨平台生成 Markdown、插件 ZIP、试用 ZIP、源码 ZIP；不读取凭据、部署目录或依赖目录。
- test/：真实 MCP SDK 集成、下载包、插件结构及 ChatGPT 导航验证。

VERCEL_PROJECT_PRODUCTION_URL 由 Vercel 提供，作为正式域名来源。如平台未提供，可手动设置为自己的正式 hostname（不带 https://）。本地构建默认指向原公开试用站。

公开源码不包含 .env、.vercel、node_modules 或账户凭据。下载 ZIP 是构建产物，不提交 Git。新版本建议通过分支与 PR 发布。

## 来源与范围

演示底图是 AI 生成的虚构街道；A/B/C/D 是分别基于该底图的实际编辑结果，仅保留修正后的 B 方案。原始 JPEG Logo 保留原样，PNG 是用于 ChatGPT 图标上传的压缩编码副本。新增校园测试图片由发布者提供，保留原文件；编辑结果来自 ChatGPT Create image 实测。来源、地点和交通组织未独立核验，无实测尺寸或实施结论。

改为自己的品牌发布前，请修改页面和说明中的品牌、联系方式与演示来源说明。此项目独立实现，与 NBTC、Norday、Dutch Cycling Lifestyle 无隶属或背书关系。MCP 直接试用不代表通过 ChatGPT 公共目录审核。

官方参考：[添加自定义 MCP](https://developers.openai.com/api/docs/guides/custom-mcp-server) · [Vercel MCP](https://vercel.com/docs/mcp/build) · [Deploy Button](https://vercel.com/docs/deploy-button)

验证范围：公开下载包是技能版 v1.1.1，已通过 ChatGPT 上传与安装。测试账号又应用了图标资源修复 v1.1.2，但详情页仍显示默认盾牌，因此未将此图标尝试标记为显示成功。出图测试包括直接生成及一次前景停车修正；/samples/ 展示旧云端流程＋Create image 的独立实测图。
