# 课件卡片批量生成器

根据 CSV 表格批量生成 1920×1080 PNG 课件卡片。默认采用简洁浅色知识卡片版式：标题居中突出、正文居中分行并增加行距、底部细分隔线、出处右对齐。可选背景图会经过浅色蒙层弱化，保证文字清晰。

## 目录结构

首次运行脚本或打包后的 EXE，会自动创建：

```text
card-making/
├─ make_slides.py
├─ requirements.txt
├─ build_exe.bat
├─ font.ttf                 # 必须提供：支持中文的 TTF 字体
├─ data.csv                 # 首次运行自动生成示例
├─ backgrounds/             # 可选背景图片
└─ output/                  # 自动生成的 PNG 图片
```

请准备支持中文的 TTF 字体，放在脚本或 EXE 同级目录并命名为 `font.ttf`。请确认字体许可允许随软件分发。

## CSV 格式

表头必须为 `bg_image,title,body,quote`：

| 列名 | 用途 |
| --- | --- |
| `bg_image` | 背景图片文件名，放在 `backgrounds`；留空使用浅色纯色背景 |
| `title` | 卡片顶部居中大标题 |
| `body` | 居中正文，程序自动换行 |
| `quote` | 底部横线下方的右对齐出处，可留空 |

首次运行会自动创建一条示例数据。可在 Excel 中编辑并保存为 UTF-8 CSV。正文过长导致超出内容区域时，程序会提示对应行号，请缩短文案或拆分卡片。

## Windows 一键构建 EXE

1. 安装 Python 3.9 或更高版本，并勾选 **Add Python to PATH**。
2. 下载或克隆本仓库。
3. 双击 `build_exe.bat`，自动安装依赖并运行 PyInstaller。
4. 生成文件位于 `dist/课件卡片批量生成器.exe`。

也可在项目目录运行：

```bat
python -m pip install -r requirements.txt
python -m PyInstaller --noconfirm --clean --onefile --name "课件卡片批量生成器" make_slides.py
```

## 使用 EXE

将 EXE 复制到任意文件夹，放入 `font.ttf` 后双击运行。首次启动会自动创建 `data.csv`、`backgrounds` 和 `output`。编辑 CSV 并放入背景图片后，再次运行即可批量生成图片。程序结束会等待按回车，避免窗口一闪而过。

注意：PyInstaller 单文件模式将程序和 Python 运行时打包为一个 EXE；字体、CSV 和背景图仍作为外部素材放在 EXE 同级目录或自动创建的子目录中。目标电脑无需安装 Python。
