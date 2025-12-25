# 语音工具台 - SiliconFlow API Demo

基于 SiliconFlow API 的语音处理工具集，支持文本转语音(TTS)、语音转文本(ASR)、参考音频管理和图像生成功能。

## 功能特性

- 文本转语音 (TTS)
- 语音转文本 (ASR)
- 参考音频上传与管理
- 图像生成
- 支持环境变量配置 API Key
- 生产环境代码混淆保护

## 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 配置 API Token

#### 方式一：本地开发环境变量（推荐）

复制 `.env.example` 为 `.env.local` 并填写你的 API Token：

```bash
cp .env.example .env.local
```

编辑 `.env.local`：

```env
VITE_API_TOKEN=your_api_token_here
```

#### 方式二：生产环境变量

编辑 `.env.production` 文件：

```env
VITE_API_TOKEN=your_production_api_token_here
```

#### 方式三：页面手动输入

如果不配置环境变量，也可以在页面顶部的 Token 输入框中手动填写，Token 会保存在浏览器 localStorage 中。

### 3. 本地开发

```bash
npm run dev
```

服务会自动在浏览器打开 `http://localhost:3000`

### 4. 生产构建

```bash
npm run build
```

构建完成后，所有文件会输出到 `dist/` 目录，代码已进行混淆和压缩。

### 5. 预览构建结果

```bash
npm run preview
```

## 部署指南

### 部署到静态服务器

构建完成后，将 `dist/` 目录下的所有文件上传到你的服务器即可。支持以下平台：

#### Nginx

```nginx
server {
    listen 80;
    server_name your-domain.com;
    root /path/to/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    # 启用 gzip 压缩
    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml;
}
```

#### Vercel

```bash
# 安装 Vercel CLI
npm i -g vercel

# 部署
vercel
```

或者直接连接 GitHub 仓库自动部署。

#### Netlify

1. 拖拽 `dist/` 目录到 Netlify Drop 页面
2. 或连接 GitHub 仓库，设置构建命令为 `npm run build`，发布目录为 `dist`

#### GitHub Pages

```bash
# 构建
npm run build

# 部署到 gh-pages 分支
npx gh-pages -d dist
```

### 环境变量配置

部署时，你可以通过以下方式设置 API Token：

1. **编辑 `.env.production` 文件后构建**（不推荐提交到代码仓库）
2. **使用平台的环境变量功能**：
   - Vercel: Project Settings → Environment Variables
   - Netlify: Site Settings → Build & Deploy → Environment
   - 设置变量名为 `VITE_API_TOKEN`

## 项目结构

```
.
├── index.html          # 主页面
├── app.js             # 应用逻辑
├── styles.css         # 样式文件
├── vite.config.js     # Vite 配置（包含代码混淆设置）
├── package.json       # 项目配置
├── .env.example       # 环境变量模板
├── .env.production    # 生产环境变量
└── .gitignore         # Git 忽略文件
```

## 代码混淆说明

生产构建时会自动应用以下混淆策略：

- 变量名和函数名混淆
- 移除所有 console.log
- 移除注释和空白字符
- Gzip 压缩

混淆配置见 `vite.config.js` 中的 terserOptions 部分。

## 安全建议

1. **不要将 `.env.local` 和 `.env.production` 文件提交到代码仓库**
2. **使用平台的环境变量功能管理敏感信息**
3. **定期更换 API Token**
4. **生产环境使用 HTTPS**

## 技术栈

- Vite 5.x - 构建工具
- Vanilla JavaScript - 无框架依赖
- Terser - 代码混淆和压缩
- vite-plugin-compression - Gzip 压缩

## 许可

MIT
