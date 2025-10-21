from __future__ import annotations

import os
import sys
from pathlib import Path
from typing import Optional

from PySide6.QtWidgets import QApplication
from PySide6.QtCore import Qt

from .ui.main_window import MainWindow


def load_qss() -> str:
    # Try to load QSS from package assets
    style_path_candidates = [
        Path(__file__).parent / "assets" / "styles.qss",
        Path.cwd() / "assets" / "styles.qss",
    ]
    for p in style_path_candidates:
        if p.exists():
            try:
                return p.read_text(encoding="utf-8")
            except Exception:
                pass
    return ""


def main(argv: Optional[list[str]] = None) -> int:
    argv = argv or sys.argv
    app = QApplication(argv)
    app.setApplicationName("Robotic Arm Control")
    app.setAttribute(Qt.AA_UseHighDpiPixmaps, True)

    qss = load_qss()
    if qss:
        app.setStyleSheet(qss)

    window = MainWindow()
    window.resize(1200, 800)
    window.show()

    return app.exec()


if __name__ == "__main__":
    raise SystemExit(main())
