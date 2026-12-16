# CITIPEDIA 街道焕新 · 可独立部署的 MCP 模板

一览众山小CITIPEDIA。上传街景照片，在自己的 ChatGPT 中探索骑行友好绿色街道。提供四方案流程、提示词、合成场景对比演示及 Markdown／ZIP 试用包。

[在线试用](https://citipedia-street-reimaginer.vercel.app) · [安装指南](https://citipedia-street-reimaginer.vercel.app/install.html)

## 一键部署自己的版本

[Deploy with Vercel](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FNodeXign%2FProduct%2Ftree%2Fmain%2Fcitipedia-street-reimaginer&project-name=citipedia-street-reimaginer&repository-name=citipedia-street-reimaginer)

1. 点击按钮，登录自己的 Vercel，选择自己的 Git 账号和新仓库名称。
2. 模板选用本目录，使用 vercel.json 中的配置部署。无需图片 API Key 或数据库。
3. 部署成功后，以 `https://你的正式域名/mcp` 添加到 ChatGPT。下载的 Markdown 与 MCP 返回链接会采用自己的正式域名。
4. 一键入口仍需要本人确认账号、仓库及部署。独立托管的额度与费用由自己的 Vercel 方案决定。

手动 Fork／Import 整个 NodeXign/Product 时，将 Vercel **Root Directory** 设置为 `citipedia-street-reimaginer`。GitHub Pages 不运行本项目的 Node.js MCP 服务。

## 两种使用方式

- **Level 1 单次使用**：下载 Markdown，在自己的 ChatGPT 对话上传它和一张街景，再提出要求。先解压 ZIP，不需要让 ChatGPT 阅读整个压缩包。
- **Level 2 创建自己的插件入口**：ChatGPT 网页 Plugins → Add → Add custom MCP server，填写站点 /mcp 地址，认证选 **No authentication**。阅读提示后创建、Connect，再通过 @ 选择插件使用。可上传 public/assets/citipedia-icon.png 作为图标。账号／工作区权限可能限制该入口。

MCP 只返回流程、提示词与下载链接；实际看图与出图使用各自 ChatGPT 的功能和额度。本服务不接收照片文件、不调用图片 API，也不提供共享 API Key。网页本身不生成新图片。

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
- scripts/build-downloads.mjs：跨平台生成 Markdown、试用 ZIP、源码 ZIP；不读取凭据、部署目录或依赖目录。
- test/：真实 MCP SDK 集成、下载包及部署链接验证。

VERCEL_PROJECT_PRODUCTION_URL 由 Vercel 提供，作为正式域名来源。如平台未提供，可手动设置为自己的正式 hostname（不带 https://）。本地构建默认指向原公开试用站。

公开源码不包含 .env、.vercel、node_modules 或账户凭据。下载 ZIP 是构建产物，不提交 Git。新版本建议通过分支与 PR 发布。

## 来源与范围

演示底图是 AI 生成的虚构街道；A/B/C/D 是分别基于该底图的实际编辑结果，仅保留修正后的 B 方案。原始 JPEG Logo 保留原样，PNG 是用于 ChatGPT 图标上传的压缩编码副本。没有 Google 街景、实测尺寸或真实项目结论。

改为自己的品牌发布前，请修改页面和说明中的品牌、联系方式与演示来源说明。此项目独立实现，与 NBTC、Norday、Dutch Cycling Lifestyle 无隶属或背书关系。MCP 直接试用不代表通过 ChatGPT 公共目录审核。

官方参考：[添加自定义 MCP](https://developers.openai.com/api/docs/guides/custom-mcp-server) · [Vercel MCP](https://vercel.com/docs/mcp/build) · [Deploy Button](https://vercel.com/docs/deploy-button)
