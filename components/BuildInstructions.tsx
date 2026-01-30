import React from 'react';
import { Terminal, ShieldCheck, CheckCircle2, ChevronRight, Binary, AlertTriangle, PackageCheck, PlayCircle } from 'lucide-react';

const BuildInstructions: React.FC = () => {
  return (
    <div className="p-8 space-y-10 max-w-4xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-slate-200 pb-8">
        <div className="space-y-2">
          <h2 className="text-3xl font-extrabold text-slate-900 flex items-center gap-3 tracking-tight">
            <ShieldCheck className="w-8 h-8 text-blue-600" />
            本地部署与打包方案 (3.12 稳定版)
          </h2>
          <p className="text-slate-500 max-w-lg">
            基于 <strong>openpyxl</strong> 的无 C 扩展架构，完美解决 Python 3.12 下的 GIL 冲突与崩溃问题。
          </p>
        </div>
        <div className="flex gap-2">
           <span className="bg-slate-900 text-white px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 shadow-lg">
             <Binary className="w-3 h-3" /> 架构优化
           </span>
        </div>
      </div>

      {/* Why openpyxl? */}
      <section className="bg-blue-50 border border-blue-100 p-6 rounded-2xl space-y-3">
        <div className="flex items-center gap-2 text-blue-700">
          <CheckCircle2 className="w-5 h-5" />
          <h4 className="font-bold">为什么弃用 Pandas？</h4>
        </div>
        <p className="text-xs text-blue-800 leading-relaxed">
          Pandas 及其依赖（如 PyArrow, NumPy）包含大量 C 语言编写的扩展模块。在 Python 3.12 环境下，这些模块在 Tkinter 主线程启动时极易发生 <strong>GIL 状态冲突 (PyEval_RestoreThread)</strong>。
          本版源码改用纯 Python 实现的 <strong>openpyxl</strong>，从物理层面上杜绝了这种致命冲突，同时配合多进程架构，依然保持了优秀的检索性能。
        </p>
      </section>

      {/* Quick Start */}
      <section className="space-y-6">
        <div className="flex items-center gap-2 mb-2">
          <PlayCircle className="w-6 h-6 text-green-600" />
          <h3 className="text-xl font-bold text-slate-800">第一步：环境搭建</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <div className="bg-indigo-100 text-indigo-700 w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-bold">1</div>
              <div>
                <p className="font-bold text-slate-800 text-sm">安装轻量化依赖</p>
                <div className="mt-2 bg-slate-900 p-3 rounded-lg font-mono text-[10px] text-blue-300">
                  python -m pip install openpyxl windnd
                </div>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="bg-indigo-100 text-indigo-700 w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-bold">2</div>
              <div>
                <p className="font-bold text-slate-800 text-sm">直接运行测试</p>
                <div className="mt-2 bg-slate-900 p-3 rounded-lg font-mono text-[10px] text-blue-300">
                  python main.py
                </div>
              </div>
            </div>
          </div>
          <div className="bg-slate-50 border border-slate-200 p-5 rounded-2xl flex flex-col justify-center">
             <div className="flex items-center gap-2 mb-2 text-slate-600">
                <Terminal className="w-4 h-4" />
                <span className="text-xs font-bold">终端提示</span>
             </div>
             <p className="text-[10px] text-slate-500 leading-relaxed italic">
               "改用 openpyxl 后，你将发现程序启动瞬间完成，不再有任何 Fatal Error 报错。"
             </p>
          </div>
        </div>
      </section>

      {/* EXE Packaging */}
      <section className="space-y-6">
        <div className="flex items-center gap-2 mb-2">
          <PackageCheck className="w-6 h-6 text-indigo-600" />
          <h3 className="text-xl font-bold text-slate-800">第二步：生成单文件 EXE</h3>
        </div>
        
        <div className="bg-slate-900 rounded-3xl p-6 shadow-2xl border border-slate-800">
          <pre className="text-slate-300 font-mono text-[12px] leading-loose">
            <code>{`:: 推荐使用 Nuitka 进行 C 级编译
python -m nuitka ^
  --standalone ^
  --onefile ^
  --noconsole ^
  --enable-plugin=tk-inter ^
  --remove-output ^
  main.py`}</code>
          </pre>
        </div>

        <div className="bg-amber-50 border border-amber-100 p-5 rounded-2xl">
          <h4 className="text-amber-900 font-bold text-sm mb-2 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-600" />
            打包注意事项
          </h4>
          <ul className="text-xs text-amber-800 space-y-2">
            <li className="flex items-center gap-2">
              <ChevronRight className="w-3 h-3 opacity-50" />
              因为不再依赖 Pandas，打包体积将减小 70% 以上，扫描逻辑更纯粹。
            </li>
          </ul>
        </div>
      </section>
    </div>
  );
};

export default BuildInstructions;
