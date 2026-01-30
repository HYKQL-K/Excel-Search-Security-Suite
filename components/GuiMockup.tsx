import React, { useState, useEffect } from 'react';
import { Search, Trash2, FileSpreadsheet, AlertCircle, UploadCloud, Zap, Loader2, Info, ShieldCheck, FileText, ChevronLeft, ChevronRight, Hash, User, LayoutGrid } from 'lucide-react';

interface ExcelFile {
  id: string;
  name: string;
}

interface ResultRow {
  id: number;
  file: string;
  name: string;
  code: string;
  dept: string;
  date: string;
}

const STORAGE_KEY = 'excel_search_suite_files';
const ITEMS_PER_PAGE = 8;

const GuiMockup: React.FC = () => {
  const [primary, setPrimary] = useState('');
  const [secondary, setSecondary] = useState('');
  const [files, setFiles] = useState<ExcelFile[]>([]);
  const [results, setResults] = useState<ResultRow[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [isAddingFiles, setIsAddingFiles] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    const savedFiles = localStorage.getItem(STORAGE_KEY);
    if (savedFiles) {
      try {
        setFiles(JSON.parse(savedFiles));
      } catch (e) {
        console.error('Failed to parse saved files', e);
      }
    } else {
      setFiles([
        { id: '1', name: '2023_财务报表.xlsx' },
        { id: '2', name: '2024_人力资源.xlsx' },
        { id: '3', name: '2024_技术中心.xlsx' }
      ]);
    }
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(files));
    }
  }, [files, isLoaded]);

  const handleSearch = () => {
    setError(null);
    setResults([]);
    setCurrentPage(1);

    if (!primary.trim()) {
      setError('请输入检索关键词！');
      return;
    }

    setIsSearching(true);
    setTimeout(() => {
      setIsSearching(false);
      if (primary.length > 3) {
        const mockResults: ResultRow[] = Array.from({ length: 45 }).map((_, i) => ({
          id: i,
          file: i % 3 === 0 ? '2024_人力资源.xlsx' : (i % 2 === 0 ? '2023_财务报表.xlsx' : '历史档案.xlsx'),
          name: ['张三', '李四', '王五', '赵六', '钱七'][i % 5],
          code: primary + (1000 + i),
          dept: ['研发部', '市场部', '财务部', '总经办'][i % 4],
          date: `2024-0${(i % 9) + 1}-15`
        }));
        setResults(mockResults);
      } else {
        setResults([]);
        setError('未找到匹配记录');
      }
    }, 1200);
  };

  const handleExport = () => {
    setExporting(true);
    setTimeout(() => {
      setExporting(false);
      alert(`已将 ${results.length} 条数据导出为 TXT 文本！`);
    }, 1000);
  };

  const addFiles = (newFileNames: string[]) => {
    setIsAddingFiles(true);
    setTimeout(() => {
      const newEntries = newFileNames.map(name => ({
        id: Math.random().toString(36).substr(2, 9),
        name: name.endsWith('.xlsx') || name.endsWith('.xls') ? name : `${name}.xlsx`
      }));
      setFiles(prev => [...prev, ...newEntries]);
      setIsAddingFiles(false);
    }, 1500);
  };

  const removeFile = (id: string) => {
    setFiles(files.filter(f => f.id !== id));
  };

  const totalPages = Math.ceil(results.length / ITEMS_PER_PAGE);
  const currentData = results.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  return (
    <div className="flex flex-col h-full bg-[#f1f5f9] font-sans">
      {/* Dark Header */}
      <div className="bg-[#0f172a] px-6 py-4 flex justify-between items-center text-white shrink-0">
        <div className="flex items-center gap-3">
          <div className="bg-blue-600 p-2 rounded-lg">
            <ShieldCheck className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold leading-none">Excel 极速检索系统</h1>
            <p className="text-slate-400 text-[10px] font-medium tracking-wider uppercase mt-1">Enterprise Edition v2.4</p>
          </div>
        </div>
        <div className="flex items-center">
          <span className="flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
            系统就绪
          </span>
        </div>
      </div>

      {/* Main Content: 2 Columns */}
      <div className="flex-1 overflow-hidden p-6">
        <div className="grid grid-cols-12 gap-6 h-full">
          
          {/* Left Column: Search & Results (8/12) */}
          <div className="col-span-12 lg:col-span-8 flex flex-col gap-6 h-full overflow-hidden">
            
            {/* 1. Search Card */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 shrink-0">
              <div className="flex flex-col md:flex-row gap-5 items-end">
                {/* Primary Input */}
                <div className="flex-1 w-full space-y-2">
                  <label className="text-xs font-bold text-slate-500 flex items-center gap-1.5">
                    <Hash className="w-3.5 h-3.5 text-slate-400" />
                    关键词 (ID/编号)
                  </label>
                  <div className="relative group">
                    <input 
                      type="text" 
                      value={primary}
                      onChange={(e) => setPrimary(e.target.value.toUpperCase())}
                      placeholder="请输入..."
                      className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all outline-none text-slate-700 placeholder:text-slate-400"
                    />
                    <Search className="w-5 h-5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 group-focus-within:text-blue-500 transition-colors" />
                  </div>
                </div>

                {/* Secondary Input */}
                <div className="flex-1 w-full space-y-2">
                  <label className="text-xs font-bold text-slate-500 flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-slate-400" />
                    辅助关键词 (姓名)
                  </label>
                  <div className="relative group">
                    <input 
                      type="text" 
                      value={secondary}
                      onChange={(e) => setSecondary(e.target.value)}
                      placeholder="可选..."
                      className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all outline-none text-slate-700 placeholder:text-slate-400"
                    />
                    <Info className="w-5 h-5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 group-focus-within:text-blue-500 transition-colors" />
                  </div>
                </div>

                {/* Action Button */}
                <button 
                  onClick={handleSearch}
                  disabled={isSearching}
                  className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold shadow-sm hover:shadow-md active:translate-y-0.5 transition-all disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap h-[50px] flex items-center gap-2 min-w-[140px] justify-center"
                >
                  {isSearching ? <Loader2 className="w-5 h-5 animate-spin" /> : <Search className="w-5 h-5" />}
                  <span>开始扫描</span>
                </button>
              </div>
            </div>

            {/* 2. Results Area */}
            <div className="flex-1 bg-white border border-slate-200 rounded-2xl shadow-sm flex flex-col overflow-hidden relative">
              <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-white shrink-0">
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${results.length > 0 ? 'bg-green-500' : 'bg-slate-300'}`}></div>
                  {/* UPDATE 1: Title color changed to text-black */}
                  <h3 className="font-bold text-black text-sm">检索结果</h3>
                </div>
                {results.length > 0 && (
                  <button 
                    onClick={handleExport}
                    disabled={exporting}
                    className="flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-blue-600 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded hover:border-blue-200 transition-all"
                  >
                    {exporting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <FileText className="w-3.5 h-3.5" />}
                    导出结果
                  </button>
                )}
              </div>

              <div className="flex-1 overflow-auto p-0 scrollbar-thin scrollbar-thumb-slate-200">
                {results.length > 0 ? (
                  <div className="min-w-full">
                    <div className="sticky top-0 bg-slate-50 border-b border-slate-100 grid grid-cols-12 gap-4 px-6 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider select-none z-10">
                      <div className="col-span-3">来源文件</div>
                      <div className="col-span-2">姓名</div>
                      <div className="col-span-3">编号/ID</div>
                      <div className="col-span-2">部门</div>
                      <div className="col-span-2 text-right">日期</div>
                    </div>
                    <div className="divide-y divide-slate-50">
                      {currentData.map((row) => (
                        <div key={row.id} className="grid grid-cols-12 gap-4 px-6 py-4 bg-white hover:bg-slate-50 transition-colors items-center group">
                          {/* UPDATE 2: Increased font sizes by two steps (xs->base, sm->lg) */}
                          <div className="col-span-3 flex items-center gap-2 overflow-hidden">
                            <FileSpreadsheet className="w-5 h-5 text-emerald-500 shrink-0" />
                            <span className="text-base font-medium text-slate-700 truncate">{row.file}</span>
                          </div>
                          <div className="col-span-2 text-lg font-bold text-slate-800">{row.name}</div>
                          <div className="col-span-3 font-mono text-base text-blue-600 bg-blue-50 px-2 py-0.5 rounded w-fit">{row.code}</div>
                          <div className="col-span-2 text-base text-slate-500">{row.dept}</div>
                          <div className="col-span-2 text-right text-base text-slate-400 font-mono">{row.date}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-300 select-none bg-slate-50/30">
                    {error ? (
                      <div className="flex flex-col items-center text-red-400">
                        <AlertCircle className="w-12 h-12 mb-3 opacity-80" />
                        <p className="font-bold text-sm">{error}</p>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center">
                        <div className="w-24 h-24 bg-slate-100 rounded-full flex items-center justify-center mb-6 shadow-sm">
                          <Search className="w-10 h-10 text-slate-300" />
                        </div>
                        <p className="text-base font-bold text-slate-400">准备就绪</p>
                        <p className="text-xs text-slate-400 mt-1">输入关键词开始全库检索</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Column: Files (4/12) */}
          <div className="col-span-12 lg:col-span-4 h-full overflow-hidden">
             <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col h-full">
                <div className="flex justify-between items-center mb-6 shrink-0">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-indigo-50 rounded-lg text-indigo-600">
                      <FileText className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-800 text-sm">源文件库</h3>
                      <p className="text-[10px] text-slate-400 font-medium mt-0.5">已加载 {files.length} 个文件</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => addFiles([`202${Math.floor(Math.random() * 5)}_数据表.xlsx`])}
                    disabled={isAddingFiles}
                    className="flex items-center gap-1.5 text-xs bg-slate-900 text-white px-4 py-2 rounded-lg hover:bg-slate-800 transition-all shadow-lg shadow-slate-900/10 active:scale-95"
                  >
                    {isAddingFiles ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <UploadCloud className="w-3.5 h-3.5" />}
                    <span>添加</span>
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto space-y-3 pr-2 scrollbar-thin scrollbar-thumb-slate-200">
                  {files.map(file => (
                    <div key={file.id} className="group flex justify-between items-center p-4 bg-white rounded-xl border border-slate-100 hover:border-indigo-200 hover:shadow-md hover:shadow-indigo-500/5 transition-all">
                      <div className="flex items-center gap-3 overflow-hidden">
                        <div className="w-10 h-10 rounded-lg bg-slate-50 text-slate-400 flex items-center justify-center text-[10px] font-bold tracking-tighter shrink-0 uppercase group-hover:bg-indigo-50 group-hover:text-indigo-600 transition-colors">
                          XLS
                        </div>
                        <div className="flex flex-col min-w-0">
                           <span className="text-sm font-bold text-slate-700 truncate group-hover:text-indigo-900 transition-colors">{file.name}</span>
                           <span className="text-[10px] text-slate-400 truncate">1.2 MB • 刚刚更新</span>
                        </div>
                      </div>
                      <button onClick={() => removeFile(file.id)} className="p-2 rounded-lg text-slate-300 hover:text-red-500 hover:bg-red-50 transition-all opacity-0 group-hover:opacity-100">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                  
                  {files.length === 0 && !isAddingFiles && (
                    <div className="text-center py-10 text-slate-400">
                      <div className="inline-block p-4 bg-slate-50 rounded-full mb-3">
                        <UploadCloud className="w-8 h-8 opacity-40" />
                      </div>
                      <p className="text-xs">暂无文件</p>
                    </div>
                  )}
                </div>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GuiMockup;