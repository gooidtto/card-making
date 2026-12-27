from __future__ import annotations

import sys
from pathlib import Path

from PyQt5.QtCore import QUrl, Qt
from PyQt5.QtGui import QKeySequence
from PyQt5.QtWidgets import (
    QAction, QApplication, QMainWindow, QMessageBox, QToolBar, QWidget,
    QVBoxLayout, QLabel, QSizePolicy
)
from PyQt5.QtWebEngineWidgets import QWebEngineView, QWebEngineSettings


def resource_path(name: str) -> Path:
    """Resolve local editor assets in source and PyInstaller one-file modes."""
    root = Path(getattr(sys, "_MEIPASS", Path(__file__).resolve().parent))
    return root / name


class CardStudioWindow(QMainWindow):
    def __init__(self) -> None:
        super().__init__()
        self.setWindowTitle("离线课件卡片工坊")
        self.resize(1600, 980)
        self.setMinimumSize(1120, 720)
        self.setStyleSheet("""
            QMainWindow, QWidget { background: #f5f4ef; color: #343b35; }
            QToolBar {
                background: #fbfaf6; border: 0; border-bottom: 1px solid #e5e2d9;
                spacing: 8px; padding: 7px 14px;
            }
            QToolButton {
                background: #f1f0e9; color: #45574a; border: 1px solid #e4e1d7;
                border-radius: 8px; padding: 7px 13px; font-size: 10pt;
            }
            QToolButton:hover { background: #e8ede5; }
            QLabel#appTitle { color: #34463a; font-size: 11pt; font-weight: 600; padding: 0 8px; }
        """)

        self.web = QWebEngineView(self)
        settings = self.web.settings()
        settings.setAttribute(QWebEngineSettings.LocalContentCanAccessFileUrls, True)
        settings.setAttribute(QWebEngineSettings.LocalContentCanAccessRemoteUrls, False)
        settings.setAttribute(QWebEngineSettings.JavascriptCanOpenWindows, False)
        self.web.setContextMenuPolicy(Qt.DefaultContextMenu)
        self.setCentralWidget(self.web)

        toolbar = QToolBar("工作区", self)
        toolbar.setMovable(False)
        toolbar.setFloatable(False)
        self.addToolBar(Qt.TopToolBarArea, toolbar)
        title = QLabel("  离线课件卡片工坊  ·  静かな編集室")
        title.setObjectName("appTitle")
        toolbar.addWidget(title)
        toolbar.addSeparator()

        collapse = QAction("收起 / 展开左侧编辑", self)
        collapse.setShortcut(QKeySequence("Ctrl+B"))
        collapse.setToolTip("切换左侧编辑面板（Ctrl+B）")
        collapse.triggered.connect(self.toggle_editor)
        toolbar.addAction(collapse)

        reload_action = QAction("重新载入", self)
        reload_action.setShortcut(QKeySequence.Refresh)
        reload_action.triggered.connect(self.web.reload)
        toolbar.addAction(reload_action)

        self.statusBar().showMessage("本机离线编辑 · Ctrl+B 收起或展开左侧控制面板")
        editor = resource_path("index.html")
        required = ("index.html", "styles.css", "app.js")
        missing = [name for name in required if not resource_path(name).is_file()]
        if missing:
            QMessageBox.critical(
                self, "课件卡片工坊",
                "桌面编辑器资源不完整：\n" + "\n".join(missing)
                + "\n请重新下载完整构建包。"
            )
            raise FileNotFoundError(", ".join(missing))
        url = QUrl.fromLocalFile(str(editor.resolve()))\n        url.setQuery("desktop=1&qt=1")\n        self.web.load(url)

    def toggle_editor(self) -> None:
        self.web.page().runJavaScript("""
            (() => {
              const button = document.getElementById('toggleEditor');
              if (button) button.click();
            })();
        """)


def main() -> int:
    QApplication.setAttribute(Qt.AA_ShareOpenGLContexts)
    app = QApplication(sys.argv)
    app.setApplicationName("离线课件卡片工坊")
    app.setOrganizationName("Offline Card Studio")
    window = CardStudioWindow()
    window.show()
    return app.exec_()


if __name__ == "__main__":
    raise SystemExit(main())
