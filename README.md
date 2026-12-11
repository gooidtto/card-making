# 离线课件卡片工坊

本仓库提供两种离线制作方式：

- **Firefox 扩展 / 离线网页编辑器**：在浏览器本机编辑中文卡片，实时预览并导出 1920×1080 PNG。
- **Python 批量生成器**：通过 CSV 批量生成卡片，并可打包为 Windows EXE。

## Firefox 扩展（无需联网）

扩展源码位于仓库根目录：`manifest.json`、`launch.html`、`launch.js`、`index.html`、`styles.css`、`app.js`。

功能包括：
- 纯本地运行，不加载 CDN、远程字体或在线 API。
- 中文标题、正文、出处编辑与实时画布预览。
- 清爽浅色、暖调纸感、深色典雅、鼠尾草绿四种主题。
- 本地背景图片导入、弱化蒙层、字体大小调节。
- 导出 1920×1080 PNG；项目内容可保存/载入 JSON。
- 不需要额外权限访问网页或网络。

### 在 Firefox 安装（临时加载）

1. 下载本仓库 ZIP 并解压，或克隆仓库。
2. 在 Firefox 地址栏打开 `about:debugging#/runtime/this-firefox`。
3. 点击 **临时载入附加组件**，选择解压目录中的 `manifest.json`。
4. 点击工具栏扩展图标，再点 **打开编辑器**。
5. 在编辑器中输入内容、选择主题或导入背景图，点击 **导出 PNG**。

临时加载的扩展通常在 Firefox 重启后需要重新载入。若需长期安装/分发，需按 Mozilla 的扩展签名流程提交并签名；本仓库提供的是未签名源码包。

### 直接作为离线网页使用

也可直接用 Firefox 打开仓库中的 `index.html`。编辑、预览、图片导出均在本机完成，无需启动服务器。

## Python 批量生成器与 Windows EXE

根据 CSV 表格批量生成 1920×1080 PNG。默认采用浅色居中排版，支持背景图和中文自动换行。

### 目录与素材

```text
card-making/
├─ make_slides.py
├─ requirements.txt
├─ build_exe.bat
├─ font.ttf                 # 自备支持中文的 TTF 字体
├─ data.csv                 # 首次运行自动生成
├─ backgrounds/             # 可选背景图片
└─ output/                  # 输出 PNG
```

CSV 表头必须为 `bg_image,title,body,quote`。背景图片放入 `backgrounds`，图片名填写在 `bg_image`；留空使用浅色背景。

### 构建 EXE

1. Windows 安装 Python 3.9 或更高版本，并勾选 **Add Python to PATH**。
2. 双击 `build_exe.bat`。
3. 成功后 EXE 位于 `dist/课件卡片批量生成器.exe`。
4. 将 EXE 与支持中文的 `font.ttf` 放在同一目录，双击即可运行。

也可手动执行：

```bat
python -m pip install -r requirements.txt
python -m PyInstaller --noconfirm --clean --onefile --name "课件卡片批量生成器" make_slides.py
```

## GitHub Actions 自动构建

仓库的 Windows 构建工作流会在相关源码变更时自动运行，也可在 GitHub Actions 页面手动触发。成功后可从运行记录的 Artifacts 下载 EXE。

## 隐私与离线说明

Firefox 编辑器不请求网络、不上传图片或文字。字体采用系统字体回退；不同电脑的字体可能导致细微排版差异。Python/EXE 版本需要自行提供 `font.ttf`，并确保字体许可允许使用。
