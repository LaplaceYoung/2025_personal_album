
import React, { useState, useEffect, useRef } from 'react';
import { Search, X, Check, Loader2, Globe, Upload, ImagePlus } from 'lucide-react';
import { Album, Language } from '../types.ts';
import { searchAlbums } from '../services/itunesService.ts';
import { searchLastFm } from '../services/lastFmService.ts';
import { refineAlbumSearch } from '../services/geminiService.ts';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (albums: Album[]) => void;
  initialAlbums: Album[];
  language: Language;
  categoryLabel: string;
}

const SearchModal: React.FC<SearchModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  initialAlbums,
  language,
  categoryLabel
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [results, setResults] = useState<Album[]>([]);
  const [selected, setSelected] = useState<Album[]>(initialAlbums);
  const [loading, setLoading] = useState(false);
  const [isGrounding, setIsGrounding] = useState(false);
  const [region, setRegion] = useState<string>('CN');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const t = {
    search: language === 'zh' ? '搜索专辑...' : 'Search albums...',
    selected: language === 'zh' ? '已选择' : 'Selected',
    confirm: language === 'zh' ? '确认' : 'Confirm',
    cancel: language === 'zh' ? '取消' : 'Cancel',
    limit: language === 'zh' ? '最多选择4张' : 'Select up to 4',
    grounding: language === 'zh' ? '正在智能识别专辑信息...' : 'Refining search with AI...',
    upload: language === 'zh' ? '上传图片' : 'Upload Image',
  };

  useEffect(() => {
    if (isOpen) {
      setSelected(initialAlbums);
    }
  }, [isOpen, initialAlbums]);

  const handleSearch = async () => {
    const trimmedQuery = searchTerm.trim();
    if (!trimmedQuery) return;

    setLoading(true);
    setIsGrounding(true);

    try {
      // Step 1: Use Gemini to refine search terms
      const refinedItems = await refineAlbumSearch(trimmedQuery);
      setIsGrounding(false);

      let allResults: Album[] = [];

      // Helper for Last.fm search
      const runLastFmSearch = async (query: string) => {
        try {
          return await searchLastFm(query);
        } catch (e) {
          console.error("Last.fm search error", e);
          return [];
        }
      };

      // Helper for iTunes search
      const runItunesSearch = async (query: string) => {
        try {
          return await searchAlbums(query, region);
        } catch (e) {
          console.error("iTunes search error", e);
          return [];
        }
      }

      if (refinedItems.length > 0) {
        // Step 2: Parallel Search iTunes & Last.fm using refined terms
        const searchPromises = refinedItems.map(item => {
          const query = `${item.title} ${item.artist}`;
          return Promise.all([runItunesSearch(query), runLastFmSearch(query)]);
        });

        const searchResults = await Promise.all(searchPromises);
        // Flatten: refinedItems -> [ [itunesRes, lfmRes], [itunesRes, lfmRes] ] -> allResults
        allResults = searchResults.flat(2);
      }

      // Step 3: Direct search (iTunes + Last.fm)
      const [itunesDirect, lfmDirect] = await Promise.all([
        runItunesSearch(trimmedQuery),
        runLastFmSearch(trimmedQuery)
      ]);

      allResults = [...allResults, ...itunesDirect, ...lfmDirect];

      // Sort by relevance
      const lowerQuery = trimmedQuery.toLowerCase();
      allResults.sort((a, b) => {
        const titleA = a.title.toLowerCase();
        const titleB = b.title.toLowerCase();
        const artistA = a.artist.toLowerCase();
        const artistB = b.artist.toLowerCase();

        // 1. Exact Title Match
        if (titleA === lowerQuery && titleB !== lowerQuery) return -1;
        if (titleB === lowerQuery && titleA !== lowerQuery) return 1;

        // 2. Exact Artist Match
        if (artistA === lowerQuery && artistB !== lowerQuery) return -1;
        if (artistB === lowerQuery && artistA !== lowerQuery) return 1;

        // 3. Title Starts With
        const startA = titleA.startsWith(lowerQuery);
        const startB = titleB.startsWith(lowerQuery);
        if (startA && !startB) return -1;
        if (startB && !startA) return 1;

        // 4. Title Contains
        const hasA = titleA.includes(lowerQuery);
        const hasB = titleB.includes(lowerQuery);
        if (hasA && !hasB) return -1;
        if (hasB && !hasA) return 1;

        return 0;
      });

      // Deduplicate results by ID
      const uniqueResults = Array.from(
        new Map(allResults.map(item => [item.id, item])).values() // item.id should be unique enough
      ).slice(0, 50);

      setResults(uniqueResults);
    } catch (err) {
      console.error("Search failed:", err);
    } finally {
      setIsGrounding(false);
      setLoading(false);
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const coverUrl = e.target?.result as string;
        const newAlbum: Album = {
          id: `custom-${Date.now()}`,
          title: language === 'zh' ? '自定义专辑' : 'Custom Album',
          artist: language === 'zh' ? '未知艺人' : 'Unknown Artist',
          coverUrl: coverUrl
        };

        if (selected.length < 4) {
          setSelected([...selected, newAlbum]);
        }
      };
      reader.readAsDataURL(file);
    }
    // Reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const toggleAlbum = (album: Album) => {
    if (selected.find(a => a.id === album.id)) {
      setSelected(selected.filter(a => a.id !== album.id));
    } else {
      if (selected.length < 4) {
        setSelected([...selected, album]);
      }
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl flex flex-col max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
          <div>
            <h2 className="text-xl font-bold text-gray-900 tracking-tight">{categoryLabel}</h2>
            <p className="text-xs text-gray-500 mt-1 uppercase tracking-wider font-medium">{t.limit}</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-200 rounded-full transition-colors">
            <X size={20} className="text-gray-500" />
          </button>
        </div>

        {/* Search Bar */}
        <div className="p-6 pb-2">
          <div className="flex gap-2">
            <div className="relative group flex-1">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                placeholder={t.search}
                className="w-full pl-11 pr-4 py-3 bg-gray-100 border-2 border-transparent focus:border-black focus:bg-white rounded-xl transition-all outline-none text-sm font-medium"
              />
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-black transition-colors" size={18} />
            </div>

            <div className="flex bg-gray-100 p-1 rounded-xl">
              <button
                onClick={() => setRegion('CN')}
                className={`px-3 py-1 text-xs font-bold rounded-lg transition-all ${region === 'CN' ? 'bg-white shadow-sm text-black' : 'text-gray-400 hover:text-gray-600'}`}
              >
                CN
              </button>
              <button
                onClick={() => setRegion('US')}
                className={`px-3 py-1 text-xs font-bold rounded-lg transition-all ${region === 'US' ? 'bg-white shadow-sm text-black' : 'text-gray-400 hover:text-gray-600'}`}
              >
                Global
              </button>
            </div>
          </div>

          {/* Last.fm / Upload Hint */}
          <div className="flex justify-between items-center mt-3 px-1">
            <p className="text-[10px] text-gray-400 font-medium">
              {language === 'zh' ? '如果搜不到，请尝试上传图片或切换区域。' : 'Can\'t find it? Try uploading an image or switching regions.'}
            </p>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:text-blue-800 transition-colors bg-blue-50 px-3 py-1.5 rounded-lg"
            >
              <Upload size={14} />
              {t.upload}
            </button>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileUpload}
              accept="image/*"
              className="hidden"
            />
          </div>
        </div>

        {/* Results Area */}
        <div className="flex-1 overflow-y-auto p-6 pt-2">
          {loading ? (
            <div className="flex flex-col items-center justify-center h-48 space-y-4">
              <div className="relative">
                <Loader2 className="animate-spin text-black" size={40} />
                {isGrounding && (
                  <Globe className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-blue-500 animate-pulse" size={16} />
                )}
              </div>
              <div className="text-center">
                <span className="text-sm font-bold text-gray-900 block">{isGrounding ? t.grounding : 'Searching...'}</span>
                <span className="text-[10px] text-gray-400 uppercase tracking-widest font-medium">Verified by AI Search</span>
              </div>
            </div>
          ) : results.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {results.map((album) => {
                const isSelected = selected.find(a => a.id === album.id);
                return (
                  <button
                    key={album.id}
                    onClick={() => toggleAlbum(album)}
                    className="relative group text-left transition-all hover:scale-[1.02] active:scale-95"
                  >
                    <div className="aspect-square relative rounded-lg overflow-hidden shadow-sm border border-gray-100 bg-gray-50">
                      <img src={album.coverUrl} alt={album.title} className="w-full h-full object-cover" loading="lazy" />
                      {isSelected && (
                        <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                          <Check className="text-white" size={28} strokeWidth={3} />
                        </div>
                      )}

                      {/* Badge for Last.fm results to distinguish sources (optional, but good for debug) */}
                      {album.id.startsWith('lfm-') && (
                        <div className="absolute bottom-1 right-1 bg-red-600 text-white text-[8px] font-bold px-1.5 py-0.5 rounded shadow-sm opacity-80">
                          LAST.FM
                        </div>
                      )}
                    </div>
                    <div className="mt-2 pr-2">
                      <p className="text-xs font-bold text-gray-900 truncate">{album.title}</p>
                      <p className="text-[10px] text-gray-500 truncate">{album.artist}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-48 space-y-4">
              <div className="bg-gray-100 p-4 rounded-full">
                <ImagePlus size={32} className="text-gray-300" />
              </div>
              <div className="text-center">
                <p className="text-sm text-gray-400 font-medium italic mb-2">
                  {searchTerm ? 'No results found' : 'Search by album or artist'}
                </p>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="text-xs font-bold text-blue-500 hover:text-blue-700 underline"
                >
                  {language === 'zh' ? '直接上传图片封面' : 'Upload cover image directly'}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 bg-gray-50 border-t border-gray-100">
          <div className="flex flex-wrap gap-2 mb-4">
            {selected.map(album => (
              <div key={album.id} className="relative group">
                <img src={album.coverUrl} className="w-12 h-12 rounded shadow-md object-cover border border-white" alt="" />
                <button
                  onClick={() => toggleAlbum(album)}
                  className="absolute -top-1.5 -right-1.5 bg-black text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <X size={10} />
                </button>
              </div>
            ))}
          </div>
          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="flex-1 py-3 text-sm font-semibold text-gray-600 hover:bg-gray-200 rounded-xl transition-colors"
            >
              {t.cancel}
            </button>
            <button
              onClick={() => onConfirm(selected)}
              className="flex-1 py-3 text-sm font-semibold bg-black text-white hover:bg-gray-800 rounded-xl transition-all shadow-lg"
            >
              {t.confirm} ({selected.length})
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SearchModal;
