import sys
from pathlib import Path
import tkinter as tk
from tkinter import messagebox

import webview


def resource_path(name: str) -> Path:
    """Resolve bundled editor assets in source and PyInstaller one-file modes."""
    root = Path(getattr(sys, "_MEIPASS", Path(__file__).resolve().parent))
    return root / name


def main() -> int:
    editor = resource_path("index.html")
    required = ("index.html", "styles.css", "app.js")
    missing = [name for name in required if not resource_path(name).is_file()]
    if missing:
        root = tk.Tk()
        root.withdraw()
        messagebox.showerror(
            "课件卡片工坊",
            "桌面编辑器资源不完整：\n" + "\n".join(missing)
            + "\n请重新下载完整安装包。"
        )
        return 2

    webview.create_window(
        "离线课件卡片工坊 · Windows 桌面版",
        url=editor.resolve().as_uri() + "?desktop=1",
        width=1680,
        height=1050,
        min_size=(1100, 700),
        background_color="#f3f6f2",
        text_select=True,
    )
    # Windows uses the installed Microsoft Edge WebView2 Runtime.
    webview.start(gui="edgechromium", debug=False)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
