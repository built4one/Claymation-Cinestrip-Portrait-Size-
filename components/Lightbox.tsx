import React from 'react';
import { SceneFrame } from '../types';

interface LightboxProps {
  frame: SceneFrame | null;
  onClose: () => void;
}

const Lightbox: React.FC<LightboxProps> = ({ frame, onClose }) => {
  if (!frame || !frame.imageUrl) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-8 backdrop-blur-sm" onClick={onClose}>
      <div className="max-w-7xl w-full flex flex-col gap-4" onClick={(e) => e.stopPropagation()}>
        <div className="flex justify-between items-center border-b border-zinc-800 pb-4">
          <div className="text-emerald-500 font-mono text-sm">
            FRAME 0{frame.id} / {frame.type}
          </div>
          <button 
            onClick={onClose}
            className="text-zinc-500 hover:text-white font-mono text-xl"
          >
            [CLOSE]
          </button>
        </div>
        
        <img 
          src={frame.imageUrl} 
          alt="Full size render" 
          className="w-full h-auto max-h-[70vh] object-contain shadow-[0_0_50px_rgba(0,0,0,0.5)] border border-zinc-800"
        />

        <div className="bg-zinc-900/50 p-6 border border-zinc-800 rounded-sm">
          <p className="font-script text-zinc-400 text-sm leading-relaxed">
            <span className="text-emerald-500/50 select-none">PROMPT &gt; </span>
            {frame.fullPrompt}
          </p>
        </div>
      </div>
    </div>
  );
};

export default Lightbox;
