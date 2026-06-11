import React from 'react';
import { SceneFrame } from '../types';

interface FilmstripProps {
  frames: SceneFrame[];
  onFrameClick: (frame: SceneFrame) => void;
}

const Filmstrip: React.FC<FilmstripProps> = ({ frames, onFrameClick }) => {
  return (
    <div className="w-full relative z-10">
      <div className="flex gap-4 overflow-x-auto pb-8 pt-4 px-4 snap-x">
        {frames.map((frame, index) => (
          <div 
            key={frame.id} 
            className="flex-shrink-0 relative group snap-center cursor-pointer transition-all duration-300 hover:scale-105"
            style={{ width: 'clamp(280px, 25vw, 400px)' }}
            onClick={() => frame.status === 'COMPLETE' ? onFrameClick(frame) : null}
          >
            {/* Frame Number Badge */}
            <div className="absolute -top-3 left-4 bg-emerald-500 text-black font-bold font-mono text-xs px-2 py-1 z-20 shadow-lg">
              FRAME 0{frame.id} // {frame.type}
            </div>

            {/* Main Content Area */}
            <div className={`
              aspect-[9/16] w-full rounded-sm overflow-hidden border border-zinc-800 bg-zinc-900 shadow-2xl
              ${frame.status === 'PENDING' ? 'opacity-50' : 'opacity-100'}
              relative
            `}>
              
              {/* Image State */}
              {frame.status === 'COMPLETE' && frame.imageUrl ? (
                <img 
                  src={frame.imageUrl} 
                  alt={frame.fullPrompt} 
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center text-zinc-600 p-4 text-center border-2 border-dashed border-zinc-800">
                  {frame.status === 'GENERATING' ? (
                    <div className="flex flex-col items-center gap-2">
                      <div className="w-6 h-6 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
                      <span className="text-xs font-mono text-emerald-500 animate-pulse">RENDERING...</span>
                    </div>
                  ) : (
                    <span className="font-mono text-xs uppercase tracking-widest">
                      {frame.status === 'FAILED' ? 'GENERATION FAILED' : 'AWAITING DIRECTOR'}
                    </span>
                  )}
                </div>
              )}

              {/* Hover Overlay */}
              {frame.status === 'COMPLETE' && (
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-end p-4">
                  <p className="text-xs text-zinc-300 font-script line-clamp-3">
                    {frame.basePrompt}
                  </p>
                </div>
              )}
            </div>
            
            {/* Bottom Sprockets Decoration */}
            <div className="flex justify-between px-2 mt-2 opacity-30">
               <div className="w-2 h-2 bg-zinc-700 rounded-full"></div>
               <div className="w-2 h-2 bg-zinc-700 rounded-full"></div>
               <div className="w-2 h-2 bg-zinc-700 rounded-full"></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Filmstrip;
