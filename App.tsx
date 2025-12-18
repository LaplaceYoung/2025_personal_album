
import React, { useState, useRef } from 'react';
import { Languages, Download, Github, RefreshCw, Music2 } from 'lucide-react';
import html2canvas from 'html2canvas';
import { CATEGORIES } from './constants.ts';
import { ChartData, Language, Album } from './types.ts';
import GridItem from './components/GridItem.tsx';
import SearchModal from './components/SearchModal.tsx';

const App: React.FC = () => {
  const [language, setLanguage] = useState<Language>('zh');
  const [chartData, setChartData] = useState<ChartData>({});
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const chartRef = useRef<HTMLDivElement>(null);

  const toggleLanguage = () => setLanguage(prev => prev === 'zh' ? 'en' : 'zh');

  const updateCategory = (albums: Album[]) => {
    if (activeCategory) {
      setChartData(prev => ({
        ...prev,
        [activeCategory]: albums
      }));
      setActiveCategory(null);
    }
  };

  const clearCategory = (categoryId: string) => {
    setChartData(prev => {
      const newData = { ...prev };
      delete newData[categoryId];
      return newData;
    });
  };

  const handleExport = async () => {
    if (!chartRef.current) return;
    setIsExporting(true);

    try {
      await new Promise(r => setTimeout(r, 200));

      const canvas = await html2canvas(chartRef.current, {
        scale: 4,
        useCORS: true,
        backgroundColor: '#ffffff',
        logging: false,
        allowTaint: true,
      });

      const link = document.createElement('a');
      link.download = `my-2025-album-chart-${new Date().getTime()}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch (err) {
      console.error('Export failed:', err);
    } finally {
      setIsExporting(false);
    }
  };

  const resetAll = () => {
    if (confirm(language === 'zh' ? '确定要重置所有内容吗？' : 'Are you sure you want to reset everything?')) {
      setChartData({});
    }
  };

  const activeCategoryObject = CATEGORIES.find(c => c.id === activeCategory);

  return (
    <div className="min-h-screen bg-[#f8f8f8] text-[#111] pb-32 pt-10 px-4 flex flex-col items-center">
      <div className="w-full max-w-5xl mb-12 flex justify-between items-center">
        <div className="flex gap-3">
          <button
            onClick={toggleLanguage}
            className="flex items-center gap-2 px-5 py-2.5 bg-white rounded-full shadow-sm hover:shadow-md transition-all text-sm font-bold border border-gray-100"
          >
            <Languages size={16} />
            {language === 'zh' ? 'ENGLISH' : '简体中文'}
          </button>
          <button
            onClick={resetAll}
            className="flex items-center gap-2 px-5 py-2.5 bg-white rounded-full shadow-sm hover:shadow-md transition-all text-sm font-bold border border-gray-100 text-red-500"
          >
            <RefreshCw size={16} />
            {language === 'zh' ? '重置' : 'RESET'}
          </button>
        </div>

        <div className="hidden sm:flex gap-6 items-center">
          <div className="flex items-center gap-2 text-gray-400 font-bold text-xs tracking-widest uppercase">
            <Music2 size={14} />
            2025 Edition
          </div>
          <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="text-gray-300 hover:text-black transition-colors">
            <Github size={20} />
          </a>
        </div>
      </div>

      <div
        ref={chartRef}
        className="chart-grid-container w-full max-w-5xl p-4 sm:p-12 bg-white shadow-2xl border border-gray-100 shrink-0"
      >
        <header className="mb-8 sm:mb-14 text-center">
          <div className="inline-block border-2 border-black px-4 py-1 mb-4 sm:mb-6 text-[8px] sm:text-[10px] font-black tracking-[0.4em] uppercase">
            Music Collection
          </div>
          <h1 className="text-2xl sm:text-6xl font-black uppercase tracking-tighter italic leading-none mb-3 sm:mb-4">
            {language === 'zh' ? '2025年度个人专辑榜单' : 'Personal 2025 Album Chart'}
          </h1>
          <div className="h-1 sm:h-2 w-32 sm:w-48 bg-black mx-auto mb-4 sm:mb-6"></div>
          <p className="text-gray-400 text-[8px] sm:text-sm font-bold tracking-[0.2em] sm:tracking-[0.3em] uppercase italic opacity-60">
            {language === 'zh' ? '—— 我的年度音乐审美大盘点 ——' : '— AN ANNUAL REVIEW OF MY MUSICAL AESTHETICS —'}
          </p>
        </header>

        <div className="grid grid-cols-5 gap-px bg-black border-[1.5px] border-black overflow-hidden shadow-2xl">
          {CATEGORIES.map((cat) => (
            <div key={cat.id} className="aspect-[4/5]">
              <GridItem
                label={cat.label[language]}
                albums={chartData[cat.id] || []}
                onClick={() => setActiveCategory(cat.id)}
                onClear={(e) => {
                  e.stopPropagation();
                  clearCategory(cat.id);
                }}
              />
            </div>
          ))}
        </div>

        <footer className="mt-16 flex justify-between items-end border-t border-gray-200 pt-8">
          <div className="space-y-1">
            <p className="text-[9px] text-gray-400 font-black uppercase tracking-[0.3em] leading-none">Powered By</p>
            <p className="text-sm font-black uppercase tracking-tighter italic">CHART GEN • 2025</p>
          </div>
          <p className="text-[10px] text-gray-300 font-bold tracking-widest">© 2025 | ALL RIGHTS RESERVED</p>
        </footer>
      </div>

      <div className="fixed bottom-10 left-1/2 -translate-x-1/2 z-40">
        <button
          onClick={handleExport}
          disabled={isExporting}
          className="flex items-center gap-4 bg-black text-white px-10 py-5 rounded-full shadow-2xl hover:scale-105 active:scale-95 transition-all disabled:opacity-50 group border border-white/10"
        >
          {isExporting ? <RefreshCw size={22} className="animate-spin" /> : <Download size={22} />}
          <span className="font-black text-lg tracking-tight uppercase">
            {isExporting
              ? (language === 'zh' ? '正在生成...' : 'Generating...')
              : (language === 'zh' ? '生成并保存榜单' : 'Generate & Save Chart')
            }
          </span>
        </button>
      </div>

      <SearchModal
        isOpen={activeCategory !== null}
        onClose={() => setActiveCategory(null)}
        onConfirm={updateCategory}
        initialAlbums={activeCategory ? (chartData[activeCategory] || []) : []}
        language={language}
        categoryLabel={activeCategoryObject ? activeCategoryObject.label[language] : ''}
      />
    </div>
  );
};

export default App;
