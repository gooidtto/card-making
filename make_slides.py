import csv
import sys
import traceback
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont, ImageOps

# 打包后使用 EXE 所在目录；直接运行时使用脚本所在目录。
if getattr(sys, "frozen", False):
    BASE_DIR = Path(sys.executable).resolve().parent
else:
    BASE_DIR = Path(__file__).resolve().parent

WIDTH, HEIGHT = 1920, 1080
FONT_PATH = BASE_DIR / "font.ttf"
CSV_PATH = BASE_DIR / "data.csv"
BG_DIR = BASE_DIR / "backgrounds"
OUT_DIR = BASE_DIR / "output"

# 参考图风格：浅色画布、居中标题与正文、底部细分隔线及右对齐署名。
TITLE_SIZE = 76
BODY_SIZE = 46
QUOTE_SIZE = 32
TITLE_COLOR = (28, 31, 33)
BODY_COLOR = (65, 69, 72)
QUOTE_COLOR = (132, 138, 141)
BACKGROUND_COLOR = (246, 248, 247)
RULE_COLOR = (218, 223, 221)

SIDE_MARGIN = 140
TITLE_TOP = 105
BODY_AREA_TOP = 285
RULE_Y = 850
QUOTE_BASELINE = 945


def init_workspace():
    """创建运行目录，并在首次运行时生成可编辑的 CSV 示例。"""
    BG_DIR.mkdir(parents=True, exist_ok=True)
    OUT_DIR.mkdir(parents=True, exist_ok=True)

    if not CSV_PATH.exists():
        with CSV_PATH.open("w", encoding="utf-8-sig", newline="") as file:
            writer = csv.writer(file)
            writer.writerow(["bg_image", "title", "body", "quote"])
            writer.writerow([
                "",
                "这里是大标题",
                "这里是卡片的正文内容区域。在 1920p 的高分辨率画面上，适度的留白与行距能让文字更具呼吸感。您可以将金句、段落摘要或核心观点放置于此。",
                "—— 摘自《书籍或文章名称》 / 作者",
            ])
        print("已自动创建示例表格：data.csv")


def safe_background_path(filename):
    """仅允许读取 backgrounds 目录内的背景图片。"""
    if not filename:
        return None
    candidate = (BG_DIR / filename).resolve()
    try:
        candidate.relative_to(BG_DIR.resolve())
    except ValueError as exc:
        raise ValueError(f"背景图片路径必须位于 backgrounds 文件夹内：{filename}") from exc
    return candidate if candidate.is_file() else None


def wrap_text(text, font, max_width, draw):
    """按字符自动换行，保留用户输入的段落换行。"""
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


def load_font(size):
    try:
        return ImageFont.truetype(str(FONT_PATH), size)
    except OSError as exc:
        raise RuntimeError(
            f"无法加载字体文件：{FONT_PATH}\n"
            "请准备支持中文的 TTF 字体，放在程序同级目录并命名为 font.ttf。"
        ) from exc


def draw_centered_lines(draw, lines, font, center_x, start_y, line_height, fill):
    """绘制水平居中的多行文字，并返回最后一行之后的 Y 坐标。"""
    y = start_y
    for line in lines:
        bbox = draw.textbbox((0, 0), line, font=font)
        text_width = bbox[2] - bbox[0]
        x = center_x - text_width / 2 - bbox[0]
        draw.text((int(x), y), line, font=font, fill=fill)
        y += line_height
    return y


def create_slide(index, bg_filename, title, body, quote, fonts):
    font_title, font_body, font_quote = fonts
    bg_path = safe_background_path(bg_filename)

    # 若指定背景图，则以高透明度浅色蒙层弱化图片，保持参考图的清爽和文字可读性。
    if bg_path:
        with Image.open(bg_path) as source:
            background = ImageOps.fit(
                source.convert("RGB"),
                (WIDTH, HEIGHT),
                method=Image.Resampling.LANCZOS,
            ).convert("RGBA")
        wash = Image.new("RGBA", (WIDTH, HEIGHT), (250, 251, 250, 218))
        canvas = Image.alpha_composite(background, wash).convert("RGB")
    else:
        if bg_filename:
            print(f"[提示] 未找到背景图 {bg_filename}，使用浅色背景。")
        canvas = Image.new("RGB", (WIDTH, HEIGHT), BACKGROUND_COLOR)

    draw = ImageDraw.Draw(canvas)
    center_x = WIDTH // 2
    text_max_width = WIDTH - SIDE_MARGIN * 2

    # 标题：顶部居中、加大字号。
    title_lines = wrap_text(title, font_title, text_max_width, draw)
    title_line_height = int(TITLE_SIZE * 1.28)
    title_bottom = draw_centered_lines(
        draw, title_lines, font_title, center_x, TITLE_TOP,
        title_line_height, TITLE_COLOR
    )

    # 正文：居中排版，使用较宽行距；在标题和底部分隔线之间垂直留白。
    body_lines = wrap_text(body, font_body, text_max_width, draw)
    body_line_height = int(BODY_SIZE * 1.62)
    body_height = len(body_lines) * body_line_height
    body_start = max(BODY_AREA_TOP, title_bottom + 95)
    body_available_bottom = RULE_Y - 95

    if body_start + body_height > body_available_bottom:
        raise ValueError(
            f"第 {index} 行正文排版超出参考版式的内容区域。"
            "请缩短正文，或在 data.csv 中拆分为多张卡片。"
        )

    # 正文在可用区域内垂直居中，避免短文挤在顶部。
    body_start += max(0, (body_available_bottom - body_start - body_height) // 2)
    draw_centered_lines(
        draw, body_lines, font_body, center_x, body_start,
        body_line_height, BODY_COLOR
    )

    # 底部横向细线。
    rule_left = SIDE_MARGIN
    rule_right = WIDTH - SIDE_MARGIN
    draw.line(
        [(rule_left, RULE_Y), (rule_right, RULE_Y)],
        fill=RULE_COLOR,
        width=2,
    )

    # 出处署名：底部右对齐，允许自动换行。
    if quote:
        quote_lines = wrap_text(quote, font_quote, text_max_width, draw)
        quote_line_height = int(QUOTE_SIZE * 1.45)
        quote_top = QUOTE_BASELINE - quote_line_height * (len(quote_lines) - 1)
        for line in quote_lines:
            bbox = draw.textbbox((0, 0), line, font=font_quote)
            line_width = bbox[2] - bbox[0]
            x = rule_right - line_width - bbox[0]
            draw.text((int(x), quote_top), line, font=font_quote, fill=QUOTE_COLOR)
            quote_top += quote_line_height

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
        load_font(TITLE_SIZE),
        load_font(BODY_SIZE),
        load_font(QUOTE_SIZE),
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

    if count:
        print(f"\n全部完成！共生成 {count} 张图片，保存在：{OUT_DIR}")
    else:
        print("data.csv 中没有可生成的内容，请添加至少一行数据。")


if __name__ == "__main__":
    try:
        main()
    except Exception as error:
        print(f"\n[运行出错] {error}")
        traceback.print_exc()
    finally:
        try:
            input("\n按回车键退出窗口...")
        except (EOFError, KeyboardInterrupt):
            pass
