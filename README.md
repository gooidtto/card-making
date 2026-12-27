# 离线课件卡片工坊

本仓库包含 Firefox 离线扩展、独立离线网页、Windows 桌面版 EXE，以及 Python CSV 批量生成脚本。

## Windows 桌面版 EXE（v1.23.0 Windows 左右双栏工作区（完整复用 v1.21.0 编辑器功能））

Windows 桌面版采用左侧编辑控制面板、中央实时画布、右侧设计信息面板的左右双栏工作区，并直接承载与 Firefox 扩展相同的 index.html、styles.css 和 app.js 编辑器界面，不再使用功能精简的独立 Python 绘图界面。桌面 EXE 通过 pywebview / Microsoft Edge WebView2 运行本地编辑器；编辑和图片处理仍在本机完成。

桌面版采用成熟的左右双栏工作区：左侧为可独立滚动的参数检查器，右侧为固定可见的实时画布与导出信息；窄屏自动切换为上下布局。保留原扩展全部编辑功能，不改变绘制参数与导出算法。\n\n桌面版复用扩展编辑器的完整功能，包括：

- 中文标题、正文、出处编辑与实时画布预览。
- 10 种界面/画布主题；主题背景启停。
- 背景图片单张导入或文件夹批量导入、缩略图库、背景缩放、水平/垂直取景和画布拖动。
- 背景遮罩透明度、8 种背景虚化模式及范围控制。
- 磨砂玻璃遮罩启停、强度、模式、自定义范围和位置。
- 标题、正文、出处独立的颜色、字号、位置、宽高与对齐；正文段落首行缩进和行距。
- 字体选择与可用字体检测；分项加粗；文字发光颜色和强度。
- 自定义相框 PNG；最多四个独立鲜花 PNG 图层，各自启用、尺寸、位置和水平/垂直/对角镜像。
- 1920×1080 默认画布或背景原始尺寸；自动适配预览。
- 高清 PNG 导出或按 500 KB、800 KB、1 MB、2 MB 目标体积优化，并显示像素尺寸和文件大小估算。
- 项目 JSON 保存和载入。
- 无 CDN、远程字体或在线 API；素材不上传网络。

### 运行要求

- Windows 10/11 x64。
- Microsoft Edge WebView2 Runtime。Windows 11 通常已预装；若系统缺少运行时，需要先安装 Microsoft 官方 WebView2 Runtime。
- 本程序为便携式 EXE，不需要安装 Python。

### Windows 本地构建

1. 安装 Python 3.10 或更高版本。
2. 在仓库目录运行 build_exe.bat。
3. 构建完成后，EXE 位于 dist/离线课件卡片工坊.exe。

GitHub Actions 会在桌面入口、扩展编辑器、依赖或工作流更新时自动构建 Windows x64 EXE，并上传 30 天有效的构建产物。

## Firefox 离线扩展与网页编辑器

扩展入口：manifest.json、launch.html、launch.js、index.html、styles.css、app.js。

### Firefox 临时安装

1. 下载仓库 ZIP 并解压。
2. 在 Firefox 地址栏打开 about:debugging#/runtime/this-firefox。
3. 点击“临时载入附加组件”，选择目录中的 manifest.json。
4. 点击扩展图标，再点“打开编辑器”。

也可以直接用 Firefox 打开 index.html 作为离线网页。临时加载扩展在 Firefox 重启后通常需要重新载入；长期分发需要按 Mozilla 流程签名。

## Python CSV 批量生成器

旧版批量脚本保留在 make_slides.py，支持从 data.csv 读取多条记录并输出 PNG。CSV 表头：bg_image,title,body,quote。

## 隐私说明

桌面 UI 和 Firefox 编辑器均在本机处理文字与图片，不依赖在线服务。导出文件只写入用户选择的本地路径。


## Windows 桌面布局 v1.23.0

Windows EXE 使用严格左右双栏：左侧为可独立滚动的编辑控制面板，右侧为占满剩余空间的实时画布预览。顶部“收起左侧编辑 / 展开左侧编辑”按钮可隐藏或恢复左侧面板；桌面模式隐藏浏览器版工具导航和右侧信息栏，不受浏览器窄屏断点影响。
