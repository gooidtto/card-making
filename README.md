# 离线课件卡片工坊

本仓库包含 Firefox 离线扩展、独立离线网页、Windows 桌面 UI 生成器，以及 Python CSV 批量生成脚本。

## Windows 桌面 UI 版 EXE（推荐）

桌面程序入口：`card_studio.py`。双击 EXE 后直接打开图形界面，不再使用命令行 CSV 窗口作为主入口。

功能：
- 中文标题、正文、出处编辑，实时 16:9 预览。
- 标题、正文、出处分别选择颜色。
- 字体下拉列表读取当前 Windows 系统已安装字体；渲染时从 Windows 字体注册表定位对应字体文件。
- 标题、正文字号和出处字号调节；标题可加粗。
- 正文首行自动缩进约两个汉字宽度。
- 清爽浅色、暖调纸感、深色典雅、柔和鼠尾草四种主题。
- 输入背景目录并递归扫描图片，显示文件名列表和选中图片缩略图。
- 背景缩放（50%–180%）及虚化（0–30）调节。
- 分别导出 1920×1080、1280×720 PNG；启用 PNG optimize 和最高压缩级别。
- 所有编辑和图片处理均在本机进行，不依赖在线服务。

### Windows 构建

1. Windows 安装 Python 3.10 或更高版本，并勾选 **Add Python to PATH**。
2. 在仓库目录双击 `build_exe.bat`。
3. 构建完成后，EXE 位于 `dist/课件卡片生成器.exe`。
4. 双击 EXE 启动图形界面。字体从系统字体列表读取，不要求额外准备 `font.ttf`。

手动构建命令：

```bat
python -m pip install -r requirements.txt
python -m PyInstaller --noconfirm --clean --onefile --windowed --name "课件卡片生成器" card_studio.py
```

背景图片可选择任意本地文件夹，程序会递归扫描其子目录。图片格式支持 JPG、JPEG、PNG、WEBP、BMP、TIF、TIFF。

## Python CSV 批量生成器

旧版批量脚本仍保留在 `make_slides.py`，支持从 `data.csv` 读取多条记录并输出 PNG。该脚本适合批量自动化，不是新版 GUI EXE 的入口。

CSV 表头：`bg_image,title,body,quote`。背景图片放入 `backgrounds` 文件夹，输出位于 `output`。

## Firefox 离线扩展与网页编辑器

扩展文件：`manifest.json`、`launch.html`、`launch.js`、`index.html`、`styles.css`、`app.js`。

功能：
- 本地编辑中文标题、正文和出处，实时预览 16:9。
- 四种主题、本地背景图导入、字号调节。
- 导出 1920×1080 PNG，项目内容可保存/载入 JSON。
- 不加载 CDN、远程字体或在线 API。

### Firefox 临时安装

1. 下载仓库 ZIP 并解压。
2. 在 Firefox 地址栏打开 `about:debugging#/runtime/this-firefox`。
3. 点击 **临时载入附加组件**，选择目录中的 `manifest.json`。
4. 点击扩展图标，再点 **打开编辑器**。

也可以直接用 Firefox 打开 `index.html` 作为离线网页。临时加载扩展在 Firefox 重启后通常需要重新载入；长期分发需要按 Mozilla 流程签名。

## GitHub Actions

Windows EXE 工作流会在桌面程序相关文件更新时构建，并上传 `课件卡片生成器-Windows-x64` Artifact。也可以在仓库 Actions 页面手动运行工作流。

## 隐私说明

桌面 UI 和 Firefox 编辑器均在本机处理文字与图片，不上传素材。导出文件只写入用户选择的本地路径。


### 背景图库与取景（v1.3.0）
- 支持选择单张背景图片，或直接选择整个图片文件夹。
- 文件夹中的图片以缩略图网格展示，点击缩略图即可切换背景。
- 背景支持 100%–300% 放大、水平/垂直位置微调；放大后可直接在预览画布上拖动图片调整取景。
- 背景取景参数会随项目 JSON 保存，导出的 PNG 使用当前取景区域。

### 自定义 PNG 装饰（v1.4.0）
- 删除内置四角装饰及其样式选择。
- 移除相框和鲜花的默认样式；两者均改为用户自行选择透明 PNG 素材。
- 相框与鲜花分别有独立启用开关；相框可调整整体尺寸，鲜花可调整大小、水平位置和垂直位置。
- 不提供默认装饰素材，未选择 PNG 时画布不绘制装饰。


### 字体加粗与多层鲜花装饰（v1.5.0）
- 新增字体加粗总开关，并可分别控制标题、正文、出处加粗。
- 鲜花装饰最多支持四个独立 PNG 图层，每层可单独启用/关闭。
- 每个鲜花图层支持独立选择 PNG、大小、水平/垂直位置及水平镜像。
- 多图层按 1 至 4 的顺序叠加绘制。
