import React, { useState, useRef } from 'react';
import { SceneFrame, AppState, DirectorOutput } from './types';
import Filmstrip from './components/Filmstrip';
import Lightbox from './components/Lightbox';
import { generateDirectorScript } from './services/directorService';
import { generateSceneImage } from './services/imageService';

const INITIAL_FRAMES: SceneFrame[] = [
  { id: 1, type: 'SETUP', basePrompt: '', fullPrompt: '', imageUrl: null, status: 'PENDING' },
  { id: 2, type: 'ACTION', basePrompt: '', fullPrompt: '', imageUrl: null, status: 'PENDING' },
  { id: 3, type: 'CLIMAX', basePrompt: '', fullPrompt: '', imageUrl: null, status: 'PENDING' },
  { id: 4, type: 'RESOLUTION', basePrompt: '', fullPrompt: '', imageUrl: null, status: 'PENDING' },
];

const App: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [state, setState] = useState<AppState>({
    userPrompt: '',
    isDirecting: false,
    frames: INITIAL_FRAMES,
    error: null,
  });
  const [lightboxFrame, setLightboxFrame] = useState<SceneFrame | null>(null);

  // Handle Logic
  const handleAction = async () => {
    if (!prompt.trim()) return;

    // Reset state for new run
    setState(prev => ({
      ...prev,
      userPrompt: prompt,
      isDirecting: true,
      error: null,
      frames: INITIAL_FRAMES.map(f => ({ ...f, status: 'PENDING' })),
    }));

    try {
      // 1. Director Phase
      const script: DirectorOutput = await generateDirectorScript(prompt);
      
      const newFrames: SceneFrame[] = script.frames.map((f, i) => ({
        id: i + 1,
        type: f.type,
        basePrompt: f.description,
        fullPrompt: `Pixar Style Modern Claymation, Cinematic Shot, ${f.cameraAngle}. ${script.masterCharacterDescription}. ${f.description}. 8k resolution, highly detailed clay textures, vibrant lighting.`,
        imageUrl: null,
        status: 'PENDING' // Will switch to generating immediately after
      }));

      // Update UI with script data
      setState(prev => ({ ...prev, isDirecting: false, frames: newFrames }));

      // 2. Sequential Generation Phase (to avoid rate limits)
      for (const frame of newFrames) {
        // Update individual frame to generating
        setState(prev => ({
          ...prev,
          frames: prev.frames.map(f => f.id === frame.id ? { ...f, status: 'GENERATING' } : f)
        }));

        try {
          const imageUrl = await generateSceneImage(frame.fullPrompt);
          setState(prev => ({
            ...prev,
            frames: prev.frames.map(f => f.id === frame.id ? { ...f, imageUrl, status: 'COMPLETE' } : f)
          }));
        } catch (e) {
          console.error(`Frame ${frame.id} failed`, e);
          setState(prev => ({
            ...prev,
            frames: prev.frames.map(f => f.id === frame.id ? { ...f, status: 'FAILED' } : f)
          }));
        }
      }

    } catch (err) {
      console.error(err);
      setState(prev => ({ ...prev, isDirecting: false, error: "Director failed to plan the scene. Please try again." }));
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] text-[#e5e5e5] flex flex-col font-sans selection:bg-emerald-500/30">
      
      {/* Header */}
      <header className="p-6 border-b border-zinc-900 flex justify-between items-center bg-[#050505] sticky top-0 z-40">
        <div className="flex items-center gap-3">
          <div className="w-4 h-4 bg-emerald-500 rounded-sm"></div>
          <h1 className="text-xl font-bold tracking-tighter">CLAY<span className="text-emerald-500">ROUSEL</span> <span className="text-sm font-normal text-zinc-400 font-mono tracking-normal ml-1">by Built41</span></h1>
        </div>
        <div className="text-right hidden md:block">
          <p className="text-xs text-zinc-500 font-mono">NARRATIVE ENGINE V3</p>
          <p className="text-[10px] text-zinc-700 font-mono">POWERED BY GEMINI</p>
        </div>
      </header>

      {/* Main Workbench */}
      <main className="flex-grow flex flex-col items-center justify-center p-4 md:p-12 relative overflow-hidden">
        
        {/* Background Grid Accent */}
        <div className="absolute inset-0 z-0 opacity-10 pointer-events-none" 
             style={{ backgroundImage: 'linear-gradient(#18181b 1px, transparent 1px), linear-gradient(90deg, #18181b 1px, transparent 1px)', backgroundSize: '40px 40px' }}>
        </div>

        {/* Input Area */}
        <div className="w-full max-w-2xl mx-auto mb-12 relative z-10 text-center space-y-6">
          <h2 className="text-3xl md:text-5xl font-bold tracking-tight text-white mb-2">
            Direct your scene.
          </h2>
          <p className="text-zinc-500 max-w-md mx-auto">
            Describe a scenario. The AI Director will split it into 4 cinematic keyframes.
          </p>

          <div className="relative group">
            <input 
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="e.g. SpongeBob vs Patrick basketball game at MSG..."
              className="w-full bg-zinc-900/50 border border-zinc-700 text-white px-6 py-4 rounded-lg focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all font-mono text-sm shadow-xl"
              disabled={state.isDirecting}
              onKeyDown={(e) => e.key === 'Enter' && handleAction()}
            />
            <button 
              onClick={handleAction}
              disabled={state.isDirecting || !prompt}
              className="absolute right-2 top-2 bottom-2 bg-emerald-500 hover:bg-emerald-400 disabled:bg-zinc-800 disabled:text-zinc-600 text-black font-bold px-6 rounded-md transition-colors uppercase text-xs tracking-wider"
            >
              {state.isDirecting ? 'DIRECTING...' : 'ACTION'}
            </button>
          </div>
          
          {state.error && (
            <div className="text-red-500 font-mono text-xs">{state.error}</div>
          )}
        </div>

        {/* The Filmstrip */}
        <div className="w-full max-w-7xl mx-auto mb-12">
          <Filmstrip 
            frames={state.frames} 
            onFrameClick={(frame) => setLightboxFrame(frame)}
          />
        </div>

      </main>

      <Lightbox frame={lightboxFrame} onClose={() => setLightboxFrame(null)} />
      
    </div>
  );
};

export default App;