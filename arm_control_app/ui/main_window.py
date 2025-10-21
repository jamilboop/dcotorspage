from __future__ import annotations

from typing import Dict

from PySide6.QtCore import Qt
from PySide6.QtWidgets import (
    QComboBox,
    QGridLayout,
    QGroupBox,
    QHBoxLayout,
    QLabel,
    QLineEdit,
    QListWidget,
    QPushButton,
    QSpinBox,
    QSplitter,
    QStatusBar,
    QVBoxLayout,
    QWidget,
)


class MainWindow(QWidget):
    def __init__(self) -> None:
        super().__init__()
        self.setWindowTitle("Robotic Arm Control")
        self._build_ui()

    def _build_ui(self) -> None:
        root = QHBoxLayout(self)
        splitter = QSplitter(Qt.Horizontal, self)
        root.addWidget(splitter)

        # Left panel: Connection + Servo Controls + Presets
        left_panel = QWidget(self)
        left_layout = QVBoxLayout(left_panel)
        splitter.addWidget(left_panel)

        # Connection box
        conn_box = QGroupBox("Connection", left_panel)
        conn_layout = QGridLayout(conn_box)
        self.port_combo = QComboBox(conn_box)
        self.refresh_btn = QPushButton("Refresh", conn_box)
        self.connect_btn = QPushButton("Connect", conn_box)
        self.connect_status = QLabel("Disconnected", conn_box)
        conn_layout.addWidget(QLabel("Port:"), 0, 0)
        conn_layout.addWidget(self.port_combo, 0, 1)
        conn_layout.addWidget(self.refresh_btn, 0, 2)
        conn_layout.addWidget(self.connect_btn, 1, 1)
        conn_layout.addWidget(self.connect_status, 1, 2)
        left_layout.addWidget(conn_box)

        # Servo controls placeholder (will populate later)
        self.servos_box = QGroupBox("Servo Controls", left_panel)
        self.servos_layout = QVBoxLayout(self.servos_box)
        left_layout.addWidget(self.servos_box, 1)

        # Presets placeholder (will populate later)
        presets_box = QGroupBox("Presets & Replay", left_panel)
        presets_layout = QGridLayout(presets_box)
        self.preset_name = QLineEdit(presets_box)
        self.save_preset_btn = QPushButton("Save Preset", presets_box)
        self.preset_list = QListWidget(presets_box)
        self.apply_preset_btn = QPushButton("Apply", presets_box)
        self.delete_preset_btn = QPushButton("Delete", presets_box)
        presets_layout.addWidget(QLabel("Name:"), 0, 0)
        presets_layout.addWidget(self.preset_name, 0, 1, 1, 2)
        presets_layout.addWidget(self.save_preset_btn, 0, 3)
        presets_layout.addWidget(self.preset_list, 1, 0, 1, 4)
        presets_layout.addWidget(self.apply_preset_btn, 2, 2)
        presets_layout.addWidget(self.delete_preset_btn, 2, 3)
        left_layout.addWidget(presets_box)

        # Right panel: Visualizer placeholder
        right_panel = QWidget(self)
        right_layout = QVBoxLayout(right_panel)
        splitter.addWidget(right_panel)

        self.visualizer_placeholder = QLabel("Visualizer coming soon", right_panel)
        self.visualizer_placeholder.setAlignment(Qt.AlignCenter)
        right_layout.addWidget(self.visualizer_placeholder, 1)

        # Status bar (as a simple label at bottom)
        self.status = QStatusBar(self)
        root.addWidget(self.status)
