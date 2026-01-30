import React from 'react';
import GuiMockup from './components/GuiMockup';
import { ShieldCheck } from 'lucide-react';

const App: React.FC = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 to-slate-200 flex flex-col items-center justify-center p-3 md:p-8 font-sans">
      
      {/* Main Suite Container */}
      <div className="w-full max-w-6xl bg-white rounded-3xl shadow-2xl shadow-slate-400/20 border border-slate-200/60 overflow-hidden flex flex-col h-[90vh] backdrop-blur-xl ring-1 ring-slate-900/5">
        
        {/* Navigation Header (Removed to simplify, using internal header in Mockup) */}
        
        {/* Content Viewport */}
        <main className="flex-1 overflow-hidden relative">
           <div className="h-full w-full animate-in fade-in duration-300">
              <GuiMockup />
           </div>
        </main>
      </div>

      {/* Footer Status Bar */}
      <div className="mt-6 flex flex-wrap justify-center items-center gap-6 text-[11px] text-slate-400 font-bold uppercase tracking-wide">
        <span className="flex items-center gap-2 px-3 py-1.5 bg-white/50 rounded-full border border-white/60 shadow-sm backdrop-blur-sm">
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
          系统状态: 运行中
        </span>
        <span className="flex items-center gap-2 px-3 py-1.5 bg-white/50 rounded-full border border-white/60 shadow-sm backdrop-blur-sm">
          <div className="w-1.5 h-1.5 rounded-full bg-blue-500"></div>
          TXT 导出模块: 已就绪
        </span>
      </div>
    </div>
  );
};

export default App;