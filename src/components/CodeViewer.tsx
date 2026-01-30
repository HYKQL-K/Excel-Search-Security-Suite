import React, { useState } from 'react';
import { Copy, Check, Zap, Cpu } from 'lucide-react';

const CodeViewer: React.FC = () => {
  const [copied, setCopied] = useState(false);

  const pythonCode = `import os
import sys
import json
import re
import subprocess
import tkinter as tk
from tkinter import ttk, filedialog, messagebox

# --- 搜索逻辑 (隔离进程版) ---
def run_worker_mode():
    try:
        # 强制 UTF-8 输出，解决 Windows 编码冲突
        if hasattr(sys.stdout, 'reconfigure'):
            sys.stdout.reconfigure(encoding='utf-8')
            
        import openpyxl
        if len(sys.argv) < 5: return
        
        f_path = sys.argv[2]
        # 清洗输入
        primary = sys.argv[3].strip().upper()
        secondary = sys.argv[4].strip().upper() if sys.argv[4] != "NONE" else None

        wb = openpyxl.load_workbook(f_path, read_only=True, data_only=True)
        for sn in wb.sheetnames:
            ws = wb[sn]
            hdrs = None
            for i, row in enumerate(ws.iter_rows(values_only=True)):
                if i == 0:
                    hdrs = [str(c) if c is not None else "" for c in row]
                    continue
                
                # 行级数据清洗与匹配
                row_vals = []
                match_found = False
                for c in row:
                    if c is None: val = ""
                    else:
                        s = str(c).strip().upper()
                        # 核心修复：处理数值型身份证带来的 .0 后缀
                        if s.endswith('.0') and len(s) > 2: s = s[:-2]
                        val = s
                    row_vals.append(val)
                    if val == primary: match_found = True

                if match_found:
                    # 姓名辅助确认
                    if not secondary or any(secondary in s for s in row_vals):
                        print(json.dumps({
                            "status": "success", "filename": os.path.basename(f_path),
                            "headers": hdrs, "row": row_vals # 返回清洗后的字符串列表
                        }, ensure_ascii=False))
                        wb.close(); return
        wb.close()
        print(json.dumps({"status": "not_found"}))
    except Exception as e:
        print(json.dumps({"status": "error", "msg": str(e)}, ensure_ascii=False))

class SecureExcelSearcher:
    # ...
    def start_isolated_search(self):
        p = self.ent_primary.get().strip().upper()
        # ...
        
        # 已移除固定长度校验，支持任意长度关键词
        if not p:
            return messagebox.showwarning("校验", "请输入检索关键词")
            
        # 性能优化：根据 CPU 核心数自动调整并发
        max_workers = os.cpu_count() or 4
        for _ in range(min(len(self.remaining_files), max_workers)):
             self.spawn_worker(p, s)
`;

  const handleCopy = () => {
    navigator.clipboard.writeText(pythonCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex flex-col h-full bg-slate-950 text-slate-300">
      <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-900">
        <div className="flex items-center gap-2">
          <Zap className="w-4 h-4 text-amber-400" />
          <span className="font-mono text-xs font-semibold tracking-wider">main.py - 通用极速版 (v2.2)</span>
        </div>
        <button onClick={handleCopy} className="flex items-center gap-2 px-3 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-xs transition-all active:scale-95">
          {copied ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4 text-slate-400" />}
          {copied ? '已复制' : '复制源码'}
        </button>
      </div>
      <div className="flex-1 overflow-auto p-6 scrollbar-thin">
        <pre className="font-mono text-xs leading-relaxed text-slate-400">
          <code>{pythonCode}</code>
        </pre>
      </div>
    </div>
  );
};

export default CodeViewer;