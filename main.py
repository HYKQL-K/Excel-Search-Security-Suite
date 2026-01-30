import os
import sys
import json
import re
import subprocess
import tkinter as tk
from tkinter import ttk, filedialog, messagebox
import customtkinter as ctk

# ========================================================
# 搜索逻辑 (Worker Mode) - 保持不变
# ========================================================
def run_worker_mode():
    """搜索进程执行函数：扫描整个文件并返回所有匹配项"""
    try:
        if hasattr(sys.stdout, 'reconfigure'):
            sys.stdout.reconfigure(encoding='utf-8')
            
        import openpyxl
        
        if len(sys.argv) < 5: return
        
        file_path = sys.argv[2]
        primary = sys.argv[3].strip().upper()
        secondary = sys.argv[4].strip().upper() if sys.argv[4] != "NONE" else None

        if not os.path.exists(file_path):
            print(json.dumps({"status": "error", "msg": "File not found"}))
            return

        matches = []
        headers = []

        wb = openpyxl.load_workbook(file_path, read_only=True, data_only=True)
        for sheet_name in wb.sheetnames:
            sheet = wb[sheet_name]
            
            for i, row in enumerate(sheet.iter_rows(values_only=True)):
                if i == 0:
                    if not headers:
                        headers = [str(c) if c is not None else "" for c in row]
                    continue
                
                row_vals = []
                match_found = False
                
                for c in row:
                    if c is None: val = ""
                    else:
                        s_val = str(c).strip().upper()
                        if s_val.endswith('.0') and len(s_val) > 2:
                            s_val = s_val[:-2]
                        val = s_val
                    
                    row_vals.append(val)
                    if val == primary:
                        match_found = True
                
                if match_found:
                    if not secondary or any(secondary in rv for rv in row_vals):
                        matches.append(row_vals)
        wb.close()
        
        if matches:
            print(json.dumps({
                "status": "success", 
                "filename": os.path.basename(file_path),
                "headers": headers,
                "rows": matches
            }, ensure_ascii=False))
        else:
            print(json.dumps({"status": "not_found"}))

    except Exception as e:
        try:
            print(json.dumps({"status": "error", "msg": str(e)}, ensure_ascii=False))
        except:
            print(json.dumps({"status": "error", "msg": "Unknown system error"}))

# ========================================================
# 主 GUI 界面逻辑 (CustomTkinter 重构版)
# ========================================================
class SecureExcelSearcher(ctk.CTk):
    def __init__(self):
        super().__init__()
        
        # --- 基础配置 ---
        ctk.set_appearance_mode("Light")  # 强制浅色主题
        ctk.set_default_color_theme("blue")
        
        self.title("Excel 极速检索系统 - 专业版")
        self.geometry("1280x850")
        self.minsize(1100, 700)
        
        # 配置文件路径
        self.config_file = "sys_secure_config.bin"
        self.file_db = self.load_config()
        
        # 运行时状态
        self.active_processes = []
        self.all_results = []
        self.remaining_files = []
        
        # UI 配色常量
        self.COLOR_HEADER_BG = "#0f172a"      # 深蓝黑
        self.COLOR_MAIN_BG = "#f1f5f9"        # 浅灰背景
        self.COLOR_CARD_BG = "#ffffff"        # 白色卡片
        self.COLOR_PRIMARY = "#2563eb"        # 主色蓝
        self.COLOR_PRIMARY_HOVER = "#1d4ed8"  # 深蓝 Hover
        self.COLOR_TEXT_MAIN = "#334155"      # 深灰字
        self.COLOR_TEXT_SUB = "#94a3b8"       # 浅灰字
        
        self.setup_ui()
        self.refresh_file_list_ui()

    def load_config(self):
        if os.path.exists(self.config_file):
            try:
                with open(self.config_file, 'r', encoding='utf-8') as f:
                    return json.load(f)
            except: return []
        return []

    def save_config(self):
        try:
            with open(self.config_file, 'w', encoding='utf-8') as f:
                json.dump(self.file_db, f, ensure_ascii=False)
        except: pass

    def setup_ui(self):
        # 根容器配置
        self.grid_rowconfigure(1, weight=1) # 0是Header, 1是内容
        self.grid_columnconfigure(0, weight=1)
        
        # ==================== 1. 顶部 Header ====================
        self.header = ctk.CTkFrame(self, fg_color=self.COLOR_HEADER_BG, height=64, corner_radius=0)
        self.header.grid(row=0, column=0, sticky="ew")
        self.header.grid_propagate(False) # 固定高度
        
        # Header 左侧
        self.logo_label = ctk.CTkLabel(
            self.header, 
            text="🛡️ Excel 极速检索系统", 
            font=("Microsoft YaHei UI", 18, "bold"),
            text_color="white"
        )
        self.logo_label.pack(side="left", padx=(24, 10))
        
        self.version_label = ctk.CTkLabel(
            self.header,
            text="ENTERPRISE EDITION V2.4",
            font=("Arial", 10, "bold"),
            text_color=self.COLOR_TEXT_SUB
        )
        self.version_label.pack(side="left", pady=(6, 0))
        
        # Header 右侧状态胶囊
        self.status_pill = ctk.CTkFrame(self.header, fg_color="#064e3b", corner_radius=20, border_width=1, border_color="#10b981")
        self.status_pill.pack(side="right", padx=24, pady=16)
        
        self.status_dot = ctk.CTkLabel(self.status_pill, text="●", font=("Arial", 10), text_color="#10b981") # 绿色点
        self.status_dot.pack(side="left", padx=(10, 2))
        self.status_text = ctk.CTkLabel(self.status_pill, text="系统就绪", font=("Microsoft YaHei UI", 11, "bold"), text_color="#34d399")
        self.status_text.pack(side="left", padx=(0, 10))

        # ==================== 2. 主内容区 (两列布局) ====================
        self.main_container = ctk.CTkFrame(self, fg_color=self.COLOR_MAIN_BG, corner_radius=0)
        self.main_container.grid(row=1, column=0, sticky="nsew")
        
        # UPDATE 3: Use uniform="group1" to strictly enforce column ratios. 
        # This prevents the left column from pushing the right column off-screen when the Treeview expands.
        self.main_container.grid_columnconfigure(0, weight=3, uniform="group1") # 左列宽
        self.main_container.grid_columnconfigure(1, weight=1, uniform="group1") # 右列窄
        self.main_container.grid_rowconfigure(0, weight=1)

        # ----- 左侧列：检索区 + 结果区 -----
        self.left_col = ctk.CTkFrame(self.main_container, fg_color="transparent")
        self.left_col.grid(row=0, column=0, sticky="nsew", padx=(24, 12), pady=24)
        self.left_col.grid_rowconfigure(1, weight=1) # 结果区自适应高度
        self.left_col.grid_columnconfigure(0, weight=1)

        # [Card 1] 检索指令
        self.search_card = ctk.CTkFrame(self.left_col, fg_color=self.COLOR_CARD_BG, corner_radius=16)
        self.search_card.grid(row=0, column=0, sticky="ew", pady=(0, 20))
        
        # 标题
        ctk.CTkLabel(self.search_card, text="# 检索指令", font=("Microsoft YaHei UI", 12, "bold"), text_color=self.COLOR_TEXT_MAIN).pack(anchor="w", padx=24, pady=(20, 10))
        
        # 输入区容器
        self.input_area = ctk.CTkFrame(self.search_card, fg_color="transparent")
        self.input_area.pack(fill="x", padx=24, pady=(0, 24))
        
        # 输入框1
        self.ent_primary = ctk.CTkEntry(
            self.input_area, 
            placeholder_text="请输入 ID/编号...",
            height=45, 
            font=("Microsoft YaHei UI", 14),
            border_color="#e2e8f0",
            fg_color="#f8fafc",
            text_color=self.COLOR_TEXT_MAIN
        )
        self.ent_primary.pack(side="left", fill="x", expand=True, padx=(0, 12))
        
        # 输入框2
        self.ent_secondary = ctk.CTkEntry(
            self.input_area, 
            placeholder_text="可选: 姓名辅助验证",
            height=45, 
            font=("Microsoft YaHei UI", 14),
            border_color="#e2e8f0",
            fg_color="#f8fafc",
            text_color=self.COLOR_TEXT_MAIN
        )
        self.ent_secondary.pack(side="left", fill="x", expand=True, padx=(0, 12))
        
        # 扫描按钮
        self.btn_scan = ctk.CTkButton(
            self.input_area, 
            text="🚀 开始扫描", 
            command=self.start_search,
            height=45,
            width=140,
            font=("Microsoft YaHei UI", 14, "bold"),
            fg_color=self.COLOR_PRIMARY,
            hover_color=self.COLOR_PRIMARY_HOVER
        )
        self.btn_scan.pack(side="left")

        # [Card 2] 检索结果
        self.result_card = ctk.CTkFrame(self.left_col, fg_color=self.COLOR_CARD_BG, corner_radius=16)
        self.result_card.grid(row=1, column=0, sticky="nsew")
        
        # 结果头部
        self.res_header = ctk.CTkFrame(self.result_card, fg_color="transparent", height=40)
        self.res_header.pack(fill="x", padx=24, pady=(20, 10))
        
        # 标题标签 (使用 self.lbl_res_title 引用) - UPDATE 1: Set initial color to #000000 (though toggle will handle it)
        self.lbl_res_title = ctk.CTkLabel(self.res_header, text="● 检索结果", font=("Microsoft YaHei UI", 12, "bold"), text_color="#000000")
        self.lbl_res_title.pack(side="left")
        
        self.btn_export = ctk.CTkButton(
            self.res_header, text="📥 导出结果 (TXT)", command=self.export_result,
            width=120, height=30, fg_color="#f1f5f9", text_color=self.COLOR_TEXT_MAIN, hover_color="#e2e8f0", state="disabled"
        )
        self.btn_export.pack(side="right")

        # 结果内容区容器 (用于切换 空状态/表格)
        self.res_content_area = ctk.CTkFrame(self.result_card, fg_color="transparent")
        self.res_content_area.pack(fill="both", expand=True, padx=24, pady=(0, 24))
        
        # --> 状态A: 空状态 (默认显示)
        # 使用 pack 代替 place，防止父容器塌陷
        self.empty_state_frame = ctk.CTkFrame(self.res_content_area, fg_color="transparent")
        self.empty_state_frame.pack(fill="both", expand=True)
        
        # 内部容器居中
        self.empty_inner = ctk.CTkFrame(self.empty_state_frame, fg_color="transparent")
        self.empty_inner.place(relx=0.5, rely=0.5, anchor="center")
        
        self.empty_icon_bg = ctk.CTkFrame(self.empty_inner, width=100, height=100, corner_radius=50, fg_color="#f8fafc")
        self.empty_icon_bg.pack(pady=(0, 16))
        ctk.CTkLabel(self.empty_icon_bg, text="🔍", font=("Arial", 40)).place(relx=0.5, rely=0.5, anchor="center")
        
        self.empty_text_main = ctk.CTkLabel(self.empty_inner, text="准备就绪", font=("Microsoft YaHei UI", 16, "bold"), text_color="#94a3b8")
        self.empty_text_main.pack()
        ctk.CTkLabel(self.empty_inner, text="输入关键词开始全库检索", font=("Microsoft YaHei UI", 12), text_color="#cbd5e1").pack(pady=(4, 0))

        # --> 状态B: 表格 (使用 ttk.Treeview 嵌入)
        self.tree_frame = ctk.CTkFrame(self.res_content_area, fg_color="white")
        # 初始不显示
        
        self.style_treeview()
        self.tree = ttk.Treeview(self.tree_frame, columns=("File", "Info"), show="headings", style="Modern.Treeview")
        self.tree.heading("File", text="来源文件")
        self.tree.heading("Info", text="匹配数据概览")
        self.tree.column("File", width=180, minwidth=150)
        self.tree.column("Info", width=600)
        
        self.tree_scroll = ttk.Scrollbar(self.tree_frame, orient="vertical", command=self.tree.yview)
        self.tree.configure(yscrollcommand=self.tree_scroll.set)
        
        self.tree.pack(side="left", fill="both", expand=True)
        self.tree_scroll.pack(side="right", fill="y")

        # ----- 右侧列：源文件库 -----
        self.right_col = ctk.CTkFrame(self.main_container, fg_color="transparent")
        self.right_col.grid(row=0, column=1, sticky="nsew", padx=(12, 24), pady=24)
        
        self.file_card = ctk.CTkFrame(self.right_col, fg_color=self.COLOR_CARD_BG, corner_radius=16)
        self.file_card.pack(fill="both", expand=True)
        
        # 文件库头部
        self.file_header = ctk.CTkFrame(self.file_card, fg_color="transparent", height=50)
        self.file_header.pack(fill="x", padx=20, pady=20)
        
        self.file_title_box = ctk.CTkFrame(self.file_header, fg_color="transparent")
        self.file_title_box.pack(side="left")
        ctk.CTkLabel(self.file_title_box, text="📄 源文件库", font=("Microsoft YaHei UI", 12, "bold"), text_color=self.COLOR_TEXT_MAIN).pack(anchor="w")
        self.lbl_file_count = ctk.CTkLabel(self.file_title_box, text="已加载 0 个文件", font=("Microsoft YaHei UI", 10), text_color=self.COLOR_TEXT_SUB)
        self.lbl_file_count.pack(anchor="w")

        # 按钮组
        self.file_btn_box = ctk.CTkFrame(self.file_header, fg_color="transparent")
        self.file_btn_box.pack(side="right")
        
        self.btn_add_file = ctk.CTkButton(
            self.file_btn_box, text="+ 添加", width=60, height=28, 
            font=("Microsoft YaHei UI", 11, "bold"), fg_color="#0f172a", hover_color="#334155",
            command=self.add_file
        )
        self.btn_add_file.pack(side="right")
        
        self.btn_clear_files = ctk.CTkButton(
            self.file_btn_box, text="清空", width=50, height=28,
            font=("Microsoft YaHei UI", 11), fg_color="transparent", text_color="#ef4444", hover_color="#fee2e2",
            command=self.clear_files
        )
        self.btn_clear_files.pack(side="right", padx=(0, 4))
        
        # 文件列表 (可滚动区域)
        self.file_list_scroll = ctk.CTkScrollableFrame(self.file_card, fg_color="transparent", label_text="")
        self.file_list_scroll.pack(fill="both", expand=True, padx=10, pady=(0, 20))

    def style_treeview(self):
        style = ttk.Style()
        style.theme_use('clam')
        style.configure("Modern.Treeview", 
                        background="white", 
                        foreground=self.COLOR_TEXT_MAIN, 
                        fieldbackground="white", 
                        rowheight=50,  # UPDATE 2: Increased rowheight for larger font
                        font=("Microsoft YaHei UI", 16), # UPDATE 2: Increased font to 16
                        borderwidth=0)
        style.configure("Modern.Treeview.Heading", 
                        background="#f8fafc", 
                        foreground=self.COLOR_TEXT_MAIN, 
                        font=("Microsoft YaHei UI", 12, "bold"), 
                        relief="flat")
        style.map("Modern.Treeview", 
                  background=[('selected', '#eff6ff')],
                  foreground=[('selected', self.COLOR_PRIMARY)])

    # ==================== 逻辑实现 ====================

    def toggle_results_view(self, show_results=False):
        """切换显示：空状态 vs 结果表格"""
        # 清除所有打包，保证互斥，且使用 pack 保证容器撑开
        self.empty_state_frame.pack_forget()
        self.tree_frame.pack_forget()
        
        if show_results:
            self.tree_frame.pack(fill="both", expand=True)
            # UPDATE 1: Permanently set to black
            self.lbl_res_title.configure(text_color="#000000") 
        else:
            self.empty_state_frame.pack(fill="both", expand=True)
            # UPDATE 1: Permanently set to black even in empty state per requirement "keep black regardless"
            self.lbl_res_title.configure(text_color="#000000")
        
        # 强制刷新
        self.res_content_area.update_idletasks()

    def refresh_file_list_ui(self):
        """刷新右侧文件列表"""
        # 清空现有子组件
        for widget in self.file_list_scroll.winfo_children():
            widget.destroy()
        
        self.lbl_file_count.configure(text=f"已加载 {len(self.file_db)} 个文件")
        
        for idx, file_path in enumerate(self.file_db):
            fname = os.path.basename(file_path)
            
            # 单个文件卡片
            item_frame = ctk.CTkFrame(self.file_list_scroll, fg_color="white", border_width=1, border_color="#e2e8f0", corner_radius=8)
            item_frame.pack(fill="x", pady=4, padx=5)
            
            # 图标
            icon_box = ctk.CTkFrame(item_frame, width=32, height=32, fg_color="#f1f5f9", corner_radius=6)
            icon_box.pack(side="left", padx=10, pady=10)
            ctk.CTkLabel(icon_box, text="XLS", font=("Arial", 9, "bold"), text_color="#64748b").place(relx=0.5, rely=0.5, anchor="center")
            
            # 文件名
            info_box = ctk.CTkFrame(item_frame, fg_color="transparent")
            info_box.pack(side="left", fill="x", expand=True)
            ctk.CTkLabel(info_box, text=fname, font=("Microsoft YaHei UI", 11, "bold"), text_color=self.COLOR_TEXT_MAIN).pack(anchor="w")
            
            # 删除按钮
            del_btn = ctk.CTkButton(
                item_frame, text="🗑️", width=30, height=30, 
                fg_color="transparent", text_color="#cbd5e1", hover_color="#fee2e2",
                command=lambda p=idx: self.remove_single_file(p)
            )
            del_btn.pack(side="right", padx=5)

    # --- 业务功能 ---

    def add_file(self):
        paths = filedialog.askopenfilenames(filetypes=[("Excel", "*.xlsx *.xls")])
        if paths:
            added = False
            for p in paths:
                if p not in self.file_db:
                    self.file_db.append(p)
                    added = True
            if added:
                self.save_config()
                self.refresh_file_list_ui()

    def remove_single_file(self, index):
        if 0 <= index < len(self.file_db):
            self.file_db.pop(index)
            self.save_config()
            self.refresh_file_list_ui()

    def clear_files(self):
        """一键清空源文件库（带二次确认）"""
        if not self.file_db: return
        
        confirm = messagebox.askyesno(
            "确认清空", 
            "确定要清空源文件库吗？\n\n这将从列表中移除所有引用，但不会删除您的磁盘文件。"
        )
        if confirm:
            self.file_db.clear()
            self.save_config()
            self.refresh_file_list_ui()
            
            # 同时重置结果区
            self.all_results = []
            for item in self.tree.get_children():
                self.tree.delete(item)
            self.toggle_results_view(False)
            self.status_text.configure(text="系统就绪", text_color="#34d399")
            self.btn_export.configure(state="disabled")

    def start_search(self):
        p = self.ent_primary.get().strip().upper()
        s = self.ent_secondary.get().strip() or "NONE"

        if not p:
            messagebox.showwarning("校验", "请输入检索关键词")
            return

        if not self.file_db:
            messagebox.showinfo("提示", "请先添加 Excel 数据源")
            return

        # UI 状态变更：搜索中
        self.btn_scan.configure(text="⏳ 扫描中...", state="disabled", fg_color="#94a3b8")
        self.btn_add_file.configure(state="disabled")
        self.btn_clear_files.configure(state="disabled")
        self.btn_export.configure(state="disabled")
        self.status_text.configure(text="全速扫描中...", text_color=self.COLOR_PRIMARY)
        self.status_dot.configure(text_color=self.COLOR_PRIMARY)
        
        # 清空旧结果
        for item in self.tree.get_children():
            self.tree.delete(item)
        self.all_results = []
        self.toggle_results_view(True) # 显示表格
        
        # 准备进程
        self.remaining_files = self.file_db.copy()
        self.active_processes = []
        
        max_workers = os.cpu_count() or 4
        for _ in range(min(len(self.remaining_files), max_workers)):
            self.spawn_worker(p, s)
        
        self.after(100, self.poll_workers)

    def spawn_worker(self, primary, secondary):
        if not self.remaining_files: return
        file_to_scan = self.remaining_files.pop(0)
        
        cmd = [sys.executable, sys.argv[0], "--worker", file_to_scan, primary, secondary]
        
        startupinfo = None
        if os.name == 'nt':
            startupinfo = subprocess.STARTUPINFO()
            startupinfo.dwFlags |= subprocess.STARTF_USESHOWWINDOW
            
        proc = subprocess.Popen(
            cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, 
            text=True, encoding='utf-8', errors='replace', startupinfo=startupinfo
        )
        self.active_processes.append(proc)

    def poll_workers(self):
        still_running = []
        for proc in self.active_processes:
            ret = proc.poll()
            if ret is not None:
                # 进程结束，读取输出
                out, _ = proc.communicate()
                try:
                    json_match = re.search(r'\{.*\}', out.strip(), re.DOTALL)
                    if json_match:
                        data = json.loads(json_match.group())
                        if data.get("status") == "success":
                            filename = data['filename']
                            headers = data['headers']
                            rows = data['rows']
                            
                            # 动态更新表头（仅第一次或列数不同时）
                            if headers and len(self.tree["columns"]) == 2:
                                columns = ["File"] + headers
                                self.tree["columns"] = columns
                                self.tree.heading("File", text="来源文件")
                                self.tree.column("File", width=120, stretch=False)
                                for h in headers:
                                    self.tree.heading(h, text=h)
                                    self.tree.column(h, width=100)
                            
                            # 插入数据
                            for r in rows:
                                values = [filename] + r
                                # 补齐或截断以匹配当前表头
                                current_cols = len(self.tree["columns"])
                                if len(values) > current_cols:
                                    values = values[:current_cols]
                                elif len(values) < current_cols:
                                    values += [""] * (current_cols - len(values))
                                
                                self.tree.insert("", "end", values=values)
                                self.all_results.append({"file": filename, "headers": headers, "row": r})
                                
                except Exception as e:
                    print(f"Parse error: {e}")
                
                # 补充新任务
                self.spawn_worker(self.ent_primary.get().strip().upper(), 
                                 self.ent_secondary.get().strip() or "NONE")
            else:
                still_running.append(proc)
        
        self.active_processes = still_running

        if not self.active_processes and not self.remaining_files:
            self.on_complete()
        else:
            self.after(100, self.poll_workers)

    def on_complete(self):
        try:
            # UI 恢复
            self.btn_scan.configure(text="🚀 开始扫描", state="normal", fg_color=self.COLOR_PRIMARY)
            self.btn_add_file.configure(state="normal")
            self.btn_clear_files.configure(state="normal")
            
            count = len(self.all_results)
            if count > 0:
                self.status_text.configure(text=f"完成: 找到 {count} 条", text_color="#059669")
                self.status_dot.configure(text_color="#059669")
                self.btn_export.configure(state="normal", fg_color="#3b82f6", text_color="white") # 激活导出按钮样式
                self.toggle_results_view(True)
            else:
                self.status_text.configure(text="完成: 未找到记录", text_color="#ef4444")
                self.status_dot.configure(text_color="#ef4444")
                self.toggle_results_view(False) # 没结果就切回空状态
                self.empty_text_main.configure(text="未找到匹配记录", text_color="#ef4444")
        except Exception as e:
            print(f"Completion Error: {e}")

    def export_result(self):
        if not self.all_results: return
        path = filedialog.asksaveasfilename(defaultextension=".txt", initialfile="批量检索结果.txt", filetypes=[("Text Files", "*.txt")])
        if path:
            try:
                with open(path, 'w', encoding='utf-8') as f:
                    f.write(f"检索关键词: {self.ent_primary.get()}\n")
                    f.write(f"总计匹配: {len(self.all_results)} 条\n")
                    f.write("=" * 60 + "\n\n")
                    for i, item in enumerate(self.all_results, 1):
                        f.write(f"[记录 {i}] 来源: {item['file']}\n")
                        headers = item['headers']
                        row_data = item['row']
                        if headers:
                            for h, d in zip(headers, row_data):
                                f.write(f"  - {h}: {d}\n")
                        else:
                             f.write(f"  - 数据: {row_data}\n")
                        f.write("-" * 30 + "\n")
                messagebox.showinfo("成功", f"成功导出 {len(self.all_results)} 条记录。")
            except Exception as e:
                messagebox.showerror("导出错误", str(e))

if __name__ == "__main__":
    if "--worker" in sys.argv:
        run_worker_mode()
    else:
        app = SecureExcelSearcher()
        app.mainloop()