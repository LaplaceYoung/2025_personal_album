
import React from 'react';
import { Plus, Trash2, Edit2 } from 'lucide-react';
import { Album } from '../types.ts';

interface GridItemProps {
  label: string;
  albums: Album[];
  onClick: () => void;
  onClear: (e: React.MouseEvent) => void;
}

const GridItem: React.FC<GridItemProps> = ({ label, albums, onClick, onClear }) => {
  const renderCovers = () => {
    if (albums.length === 0) return null;

    if (albums.length === 1) {
      return (
        <img 
          src={albums[0].coverUrl} 
          className="w-full h-full object-cover animate-in fade-in zoom-in duration-500" 
          alt={albums[0].title}
          loading="lazy"
        />
      );
    }

    if (albums.length === 2) {
      return (
        <div className="flex flex-col h-full gap-px bg-black animate-in fade-in zoom-in duration-500">
          <div className="flex-1 overflow-hidden">
            <img src={albums[0].coverUrl} className="w-full h-full object-cover" alt="" loading="lazy" />
          </div>
          <div className="flex-1 overflow-hidden">
            <img src={albums[1].coverUrl} className="w-full h-full object-cover" alt="" loading="lazy" />
          </div>
        </div>
      );
    }

    if (albums.length === 3) {
      return (
        <div className="flex flex-col h-full gap-px bg-black animate-in fade-in zoom-in duration-500">
          <div className="flex-[1.2] overflow-hidden">
            <img src={albums[0].coverUrl} className="w-full h-full object-cover" alt="" loading="lazy" />
          </div>
          <div className="flex-1 flex gap-px">
            <div className="flex-1 overflow-hidden">
              <img src={albums[1].coverUrl} className="w-full h-full object-cover" alt="" loading="lazy" />
            </div>
            <div className="flex-1 overflow-hidden">
              <img src={albums[2].coverUrl} className="w-full h-full object-cover" alt="" loading="lazy" />
            </div>
          </div>
        </div>
      );
    }

    if (albums.length === 4) {
      return (
        <div className="grid grid-cols-2 grid-rows-2 h-full gap-px bg-black animate-in fade-in zoom-in duration-500">
          <div className="overflow-hidden"><img src={albums[0].coverUrl} className="w-full h-full object-cover" alt="" loading="lazy" /></div>
          <div className="overflow-hidden"><img src={albums[1].coverUrl} className="w-full h-full object-cover" alt="" loading="lazy" /></div>
          <div className="overflow-hidden"><img src={albums[2].coverUrl} className="w-full h-full object-cover" alt="" loading="lazy" /></div>
          <div className="overflow-hidden"><img src={albums[3].coverUrl} className="w-full h-full object-cover" alt="" loading="lazy" /></div>
        </div>
      );
    }

    return null;
  };

  return (
    <div className="flex flex-col border border-black group h-full relative overflow-hidden bg-white">
      <div className="bg-black text-white px-1.5 py-1 text-[9px] sm:text-[10px] font-black uppercase tracking-[0.15em] text-center truncate border-b border-black z-10">
        {label}
      </div>
      
      <div 
        onClick={onClick}
        className="flex-1 relative cursor-pointer overflow-hidden bg-gray-50 group-hover:bg-gray-100 transition-colors"
      >
        {albums.length > 0 ? (
          <>
            {renderCovers()}
            
            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-all duration-300 flex flex-col items-center justify-center gap-3 backdrop-blur-[2px]">
              <div className="flex gap-2">
                <button 
                  onClick={(e) => { e.stopPropagation(); onClick(); }}
                  className="bg-white text-black p-2 rounded-full hover:scale-110 active:scale-90 transition-all shadow-xl"
                >
                  <Edit2 size={16} strokeWidth={2.5} />
                </button>
                <button 
                  onClick={onClear}
                  className="bg-red-500 text-white p-2 rounded-full hover:scale-110 active:scale-90 transition-all shadow-xl"
                >
                  <Trash2 size={16} strokeWidth={2.5} />
                </button>
              </div>
              <span className="text-[10px] text-white font-black uppercase tracking-widest pointer-events-none">
                {albums.length} {albums.length === 1 ? 'Album' : 'Albums'}
              </span>
            </div>
          </>
        ) : (
          <div className="h-full w-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300">
            <Plus size={24} strokeWidth={1.5} className="text-gray-400" />
          </div>
        )}
      </div>
    </div>
  );
};

export default GridItem;
