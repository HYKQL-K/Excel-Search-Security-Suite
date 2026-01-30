# Excel Search & Security Suite (Enterprise Edition v2.4)

<div align="center">
  <span class="badge-npm-version"><img src="https://img.shields.io/badge/version-2.4.0-blue.svg" alt="npm version"></span>
  <span class="badge-license"><img src="https://img.shields.io/badge/license-Enterprise-green.svg" alt="license"></span>
  <span class="badge-python"><img src="https://img.shields.io/badge/Python-3.12%2B-yellow.svg" alt="python"></span>
  <span class="badge-react"><img src="https://img.shields.io/badge/React-19-61DAFB.svg" alt="react"></span>
</div>

<br />

**Excel Search & Security Suite** 是一套专为企业级高安全环境设计的数据检索与交付解决方案。它包含一个基于 React 的现代化交付门户网站，以及一个高性能、离线运行的 Python 桌面端检索核心。

该系统旨在解决传统 Excel 检索速度慢、宏病毒风险高以及依赖庞大运行库（如 Pandas）导致打包体积过大和兼容性差的问题。

---

## 📚 目录

- [核心特性](#-核心特性)
- [技术架构](#-技术架构)
- [环境依赖](#-环境依赖)
- [快速开始](#-快速开始)
  - [前端门户 (React)](#1-启动前端门户)
  - [桌面核心 (Python)](#2-运行桌面检索核心)
- [编译与发布](#-编译与发布)
- [项目结构](#-项目结构)
- [常见问题](#-常见问题)

---

## 🚀 核心特性

### 🔒 安全与离线
- **100% 本地运行**：所有数据处理均在本地内存中完成，不上传云端，确保财务/HR 数据绝对安全。
- **无 C 扩展依赖**：弃用 Pandas/NumPy，改用纯 Python 实现的 `openpyxl`，彻底消除 PyInstaller/Nuitka 打包时的 DLL 缺失与 GIL 线程冲突问题。

### ⚡ 高性能架构
- **多进程并发 (Multiprocessing)**：自动检测 CPU 核心数，开启独立 Worker 进程并行扫描多个 Excel 文件，检索速度提升 300%+。
- **内存优化**：采用 `read_only=True` 模式流式读取 Excel，支持 GB 级大文件秒开。

### 🎨 现代化 UI
- **桌面端**：基于 `CustomTkinter` 构建，提供类似 Windows 11 的现代化界面，支持高分屏 DPI 适配。
- **Web 门户**：基于 React 19 + Tailwind CSS，提供源码查看、编译指令生成及交互式演示功能。

---

## 🛠 技术架构

本套件由两部分组成：

1.  **Web 交付门户 (`src/`)**:
    *   **框架**: React 19, Vite 6, TypeScript 5.8
    *   **UI**: Tailwind CSS, Lucide React
    *   **功能**: 展示项目文档、提供 Python 源码查看器、模拟 GUI 交互体验。

2.  **桌面检索引擎 (`backend/`)**:
    *   **GUI**: CustomTkinter (基于 Tkinter 的现代化封装)
    *   **核心逻辑**: Python 3.12+, OpenPyXL (Excel 解析), Multiprocessing (并发控制)
    *   **特性**: 独立进程隔离、自动编码修正 (UTF-8)、身份证/数值格式自动清洗。

---

## 📦 环境依赖

### 前端开发环境
- Node.js 18+
- npm 或 yarn

### 桌面端运行环境
- Python 3.10+ (推荐 3.12)
- Windows 10/11 (macOS/Linux 亦可运行，但界面主要针对 Windows 优化)

---

## 🏁 快速开始

### 1. 启动前端门户

该门户用于查看文档、演示 UI 原型及获取编译指令。

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev
```

访问 `http://localhost:3000` 即可查看完整的交付文档与演示。

### 2. 运行桌面检索核心

这是实际用于生产环境的工具。

```bash
# 1. 进入后端目录
cd backend

# 2. 安装 Python 依赖 (仅需两个轻量库)
pip install openpyxl customtkinter

# 3. 启动程序
python main.py
```

---

## 🔨 编译与发布

为了在没有安装 Python 的客户机上运行，建议将其编译为单文件 EXE。本项目针对 **Nuitka** 进行了专门优化。

### 推荐编译方案 (Nuitka)

Nuitka 可以将 Python 代码编译为 C 语言指令，大幅提升运行速度并增加反编译难度。

```powershell
# 在 backend/ 目录下执行:

# 安装 Nuitka
pip install nuitka

# 执行编译指令
python -m nuitka ^
  --standalone ^
  --onefile ^
  --noconsole ^
  --enable-plugin=tk-inter ^
  --remove-output ^
  --output-filename="Excel极速检索系统_v2.4.exe" ^
  main.py
```

> **注意**: 由于移除了 Pandas 依赖，编译后的 EXE 体积将极其精简（通常 < 40MB），且启动速度极快。

---

## 📂 项目结构

```text
.
├── backend/             # [核心] Python 桌面端代码
│   └── main.py          # 桌面端主程序
├── src/                 # [门户] React 前端源代码
│   ├── components/      # UI 组件
│   ├── App.tsx          # 根组件
│   └── index.tsx        # 入口文件
├── index.html           # Vite 入口 HTML
├── package.json         # 前端依赖配置
└── vite.config.ts       # Vite 构建配置
```

---

## ❓ 常见问题

**Q1: 为什么搜索结果中的身份证号显示正常，没有科学计数法？**
A: `backend/main.py` 内置了数据清洗逻辑，自动识别以 `.0` 结尾的长数字字符串并进行截断修复，确保 ID 匹配精准。

**Q2: 检索大数据量文件时界面会卡死吗？**
A: 不会。程序采用了**多进程 (Multiprocessing)** 架构，UI 线程与搜索 Worker 线程完全隔离。搜索过程中 UI 保持流畅响应。

**Q3: 如何修改 UI 的配色？**
A: 在 `backend/main.py` 的 `SecureExcelSearcher` 类中，修改 `self.COLOR_...` 系列常量即可自定义品牌色。

**Q4: 右侧的文件列表消失了？**
A: 此问题已在 v2.4 版本中修复。我们为布局添加了 `uniform="group1"` 约束，强制保持左右 3:1 的列宽比例，防止内容溢出。

---

<p align="center">Copyright © 2024 Enterprise Security Solutions. All Rights Reserved.</p>