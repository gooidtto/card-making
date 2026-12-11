import csv
import os
import sys
import traceback
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont, ImageOps

# PyInstaller 单文件模式下，以 exe 所在目录为工作目录；普通脚本则以脚本目录为准。
if getattr(sys, "frozen", False):
    BASE_DIR = Path(sys.executable).resolve().parent
else:
    BASE_DIR = Path(__file__).resolve().parent

WIDTH, HEIGHT = 1920, 1080
FONT_PATH = BASE_DIR / "font.ttf"
CSV_PATH = BASE_DIR / "data.csv"
BG_DIR = BASE_DIR / "backgrounds"
OUT_DIR = BASE_DIR / "output"

TITLE_SIZE = 76
BODY_SIZE = 46
QUOTE_SIZE = 34
TEXT_COLOR = (255, 255, 255)
QUOTE_COLOR = (220, 220, 220)
OVERLAY_COLOR = (0, 0, 0, 140)
MARGIN_X, MARGIN_Y = 140, 120


def init_workspace():
    """创建运行目录；首次运行时生成可直接编辑的 CSV 示例。"""
    BG_DIR.mkdir(parents=True, exist_ok=True)
    OUT_DIR.mkdir(parents=True, exist_ok=True)

    if not CSV_PATH.exists():
        with CSV_PATH.open("w", encoding="utf-8-sig", newline="") as file:
            writer = csv.writer(file)
            writer.writerow(["bg_image", "title", "body", "quote"])
            writer.writerow([
                "bg1.jpg",
                "示例标题：静夜思",
                "床前明月光，疑是地上霜。举头望明月，低头思故乡。",
                "—— 摘自《全唐诗》· 李白",
            ])
        print("已自动创建示例表格：data.csv")
        print("请将背景图片放入 backgrounds 文件夹，并将字体文件命名为 font.ttf。")


def safe_background_path(filename):
    """只允许读取 backgrounds 目录内的图片，避免 CSV 路径越界。"""
    if not filename:
        return None
    candidate = (BG_DIR / filename).resolve()
    try:
        candidate.relative_to(BG_DIR.resolve())
    except ValueError:
        raise ValueError(f"背景图片路径必须位于 backgrounds 文件夹内：{filename}")
    return candidate if candidate.is_file() else None


def wrap_text(text, font, max_width, draw):
    """按字符换行，兼容中文；保留段落间的空行。"""
    lines = []
    for paragraph in str(text or "").splitlines() or [""]:
        if not paragraph:
            lines.append("")
            continue
        line = ""
        for char in paragraph:
            candidate = line + char
            bbox = draw.textbbox((0, 0), candidate, font=font)
            if bbox[2] - bbox[0] <= max_width or not line:
                line = candidate
            else:
                lines.append(line)
                line = char
        if line:
            lines.append(line)
    return lines


def load_font(path, size):
    try:
        return ImageFont.truetype(str(path), size)
    except OSError as exc:
        raise RuntimeError(
            f"无法加载字体文件：{path}\n"
            "请准备一个支持中文的 .ttf 字体，并放在程序同级目录，命名为 font.ttf。"
        ) from exc


def create_slide(index, bg_filename, title, body, quote, fonts):
    bg_path = safe_background_path(bg_filename)
    if bg_path:
        with Image.open(bg_path) as source:
            bg = ImageOps.fit(
                source.convert("RGBA"),
                (WIDTH, HEIGHT),
                method=Image.Resampling.LANCZOS,
            )
    else:
        bg = Image.new("RGBA", (WIDTH, HEIGHT), (35, 45, 60, 255))
        if bg_filename:
            print(f"[提示] 未找到背景图 {bg_filename}，本页使用纯色背景。")

    overlay = Image.new("RGBA", (WIDTH, HEIGHT), (0, 0, 0, 0))
    overlay_draw = ImageDraw.Draw(overlay)
    overlay_draw.rounded_rectangle(
        [MARGIN_X, MARGIN_Y, WIDTH - MARGIN_X, HEIGHT - MARGIN_Y],
        radius=30,
        fill=OVERLAY_COLOR,
    )
    canvas = Image.alpha_composite(bg, overlay).convert("RGB")
    draw = ImageDraw.Draw(canvas)

    font_title, font_body, font_quote = fonts
    content_left = MARGIN_X + 90
    content_width = WIDTH - 2 * (MARGIN_X + 90)
    current_y = MARGIN_Y + 80
    bottom_limit = HEIGHT - MARGIN_Y - 150

    for line in wrap_text(title, font_title, content_width, draw):
        draw.text((content_left, current_y), line, font=font_title, fill=TEXT_COLOR)
        current_y += int(TITLE_SIZE * 1.35)

    current_y += 20
    draw.line(
        [(content_left, current_y), (content_left + 120, current_y)],
        fill=(255, 200, 80),
        width=6,
    )
    current_y += 50

    for line in wrap_text(body, font_body, content_width, draw):
        if current_y + BODY_SIZE * 1.6 > bottom_limit:
            raise ValueError(
                f"第 {index} 行内容过长，超出页面可用高度。请缩短标题或正文后重试。"
            )
        draw.text((content_left, current_y), line, font=font_body, fill=TEXT_COLOR)
        current_y += int(BODY_SIZE * 1.6)

    if quote:
        quote_lines = wrap_text(quote, font_quote, content_width, draw)
        line_height = int(QUOTE_SIZE * 1.4)
        quote_y = HEIGHT - MARGIN_Y - 80 - line_height * len(quote_lines)
        if quote_y < current_y + 20:
            raise ValueError(
                f"第 {index} 行摘录与正文空间不足，请缩短正文或摘录。"
            )
        for line in quote_lines:
            bbox = draw.textbbox((0, 0), line, font=font_quote)
            quote_width = bbox[2] - bbox[0]
            quote_x = WIDTH - MARGIN_X - 90 - quote_width
            draw.text((quote_x, quote_y), line, font=font_quote, fill=QUOTE_COLOR)
            quote_y += line_height

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    output_path = OUT_DIR / f"slide_{index:03d}.png"
    canvas.save(output_path, "PNG")
    print(f"[成功] 生成：{output_path.name}")


def main():
    init_workspace()
    if not FONT_PATH.is_file():
        raise FileNotFoundError(
            f"未找到字体文件：{FONT_PATH}\n"
            "请将支持中文的 TTF 字体放在程序同级目录，并命名为 font.ttf。"
        )

    fonts = (
        load_font(FONT_PATH, TITLE_SIZE),
        load_font(FONT_PATH, BODY_SIZE),
        load_font(FONT_PATH, QUOTE_SIZE),
    )

    with CSV_PATH.open("r", encoding="utf-8-sig", newline="") as file:
        reader = csv.DictReader(file)
        required = {"bg_image", "title", "body", "quote"}
        headers = set(reader.fieldnames or [])
        missing = required - headers
        if missing:
            raise ValueError(
                "data.csv 缺少列：" + ", ".join(sorted(missing))
                + "。请使用 bg_image,title,body,quote 作为表头。"
            )

        count = 0
        for index, row in enumerate(reader, start=1):
            if not any((value or "").strip() for value in row.values() if value):
                continue
            create_slide(
                index=index,
                bg_filename=(row.get("bg_image") or "").strip(),
                title=(row.get("title") or "").strip(),
                body=(row.get("body") or "").strip(),
                quote=(row.get("quote") or "").strip(),
                fonts=fonts,
            )
            count += 1

    if count == 0:
        print("data.csv 中没有可生成的内容，请添加至少一行数据。")
    else:
        print(f"\n全部完成！共生成 {count} 张图片，保存在：{OUT_DIR}")


if __name__ == "__main__":
    try:
        main()
    except Exception as error:
        print(f"\n[运行出错] {error}")
        print("\n详细错误信息：")
        traceback.print_exc()
    finally:
        try:
            input("\n按回车键退出窗口...")
        except (EOFError, KeyboardInterrupt):
            pass
