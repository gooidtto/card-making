# 课件卡片批量生成器

根据 CSV 表格批量生成 1920×1080 PNG 课件卡片。支持中文换行、背景图裁切、半透明圆角遮罩，并可使用 PyInstaller 打包为 Windows 单文件 EXE。

## 目录结构

首次运行 \`make_slides.py\` 或打包后的 EXE，会自动创建数据表和目录：

\`\`\`text
card-making/
├─ make_slides.py
├─ requirements.txt
├─ build_exe.bat
├─ font.ttf                 # 必须提供：支持中文的 TTF 字体
├─ data.csv                 # 首次运行自动生成示例
├─ backgrounds/             # 放置背景图片
│  └─ bg1.jpg
└─ output/                  # 自动生成的 PNG 图片
\`\`\`

> \`font.ttf\` 需要自行准备并放在脚本或 EXE 同级目录。请确认字体许可允许随软件分发。背景图片缺失时程序会使用深色纯色背景继续生成。

## CSV 格式

程序首次运行会创建 \`data.csv\`，表头必须为：

| 列名 | 用途 |
| --- | --- |
| \`bg_image\` | 背景图片文件名，图片放在 \`backgrounds\` 目录；留空则使用纯色背景 |
| \`title\` | 卡片标题 |
| \`body\` | 正文内容 |
| \`quote\` | 右下角摘录，可留空 |

示例：

\`\`\`csv
bg_image,title,body,quote
bg1.jpg,示例标题：静夜思,"床前明月光，疑是地上霜。举头望明月，低头思故乡。",—— 摘自《全唐诗》· 李白
\`\`\`

建议使用 UTF-8 或带 BOM 的 UTF-8 保存 CSV。若正文过长导致内容超出页面，程序会提示对应行号；缩短该行内容后重新运行即可。

## 方法一：Windows 一键构建 EXE

1. 安装 Python 3.9 或更高版本，并在安装时勾选 **Add Python to PATH**。
2. 将本仓库下载或克隆到本地。
3. 双击运行 \`build_exe.bat\`。脚本会安装 \`requirements.txt\` 中的依赖并执行 PyInstaller。
4. 构建成功后，EXE 位于：

   \`dist/课件卡片批量生成器.exe\`

也可以在仓库目录打开 CMD，手动执行：

\`\`\`bat
python -m pip install -r requirements.txt
python -m PyInstaller --noconfirm --clean --onefile --name "课件卡片批量生成器" make_slides.py
\`\`\`

## 方法二：直接运行 Python 脚本

\`\`\`bat
python -m pip install -r requirements.txt
python make_slides.py
\`\`\`

## 分发与使用

1. 将 \`dist/课件卡片批量生成器.exe\` 复制到目标电脑上的一个文件夹。
2. 将支持中文的字体文件放在 EXE 同级目录，并命名为 \`font.ttf\`。
3. 双击 EXE。首次运行会自动创建 \`data.csv\`、\`backgrounds\` 和 \`output\`。
4. 编辑 \`data.csv\`，将背景图片放入 \`backgrounds\`。
5. 再次双击 EXE，生成的图片会保存在 \`output\`。

EXE 使用运行文件所在目录作为工作目录，因此可以整体复制到其他位置使用；不需要在目标电脑安装 Python。首次构建仍需要在构建电脑安装 Python 和依赖。

## 注意事项

- PyInstaller 的 \`--onefile\` 只将程序及 Python 运行时打包为一个 EXE；\`font.ttf\`、CSV 和背景图片属于运行素材，应与 EXE 放在同级目录或约定目录中。
- 程序结束时会等待按回车键，避免双击运行后控制台窗口立即关闭。
- 如果 Windows SmartScreen 或杀毒软件提示未知发布者，这是未签名的个人构建程序可能出现的提示；请仅运行可信来源的构建文件。
