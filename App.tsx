
import React, { useState, useEffect } from 'react';
import ParticleSystem from './components/ParticleSystem';

const App: React.FC = () => {
  const [isAttracting, setIsAttracting] = useState(true);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
        setIsAttracting(false);
      }
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
        setIsAttracting(true);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  return (
    <div className="relative w-full h-screen bg-gray-950 overflow-hidden font-sans text-white">
      {/* UI Overlay */}
      <div className="absolute top-6 left-6 z-10 pointer-events-none">
        <h1 className="text-3xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-600">
          MAG-FLUX
        </h1>
        <div className="mt-4 space-y-2 text-xs uppercase tracking-widest text-gray-400 opacity-70">
          <p><span className="text-cyan-400 font-bold">[Arrows]</span> Move Magnet</p>
          <p><span className="text-pink-500 font-bold">[Shift]</span> Hold to Repel</p>
          <p><span className="text-white font-bold">[Space]</span> Reset</p>
        </div>
      </div>

      <div className="absolute bottom-6 left-6 z-10 pointer-events-none">
        <div className="flex items-center gap-3">
          <div className={`w-3 h-3 rounded-full animate-pulse ${isAttracting ? 'bg-cyan-500 shadow-[0_0_10px_cyan]' : 'bg-pink-500 shadow-[0_0_10px_pink]'}`} />
          <span className="text-sm font-medium uppercase tracking-widest text-gray-300">
            Field Mode: {isAttracting ? 'Attraction' : 'Repulsion'}
          </span>
        </div>
      </div>

      {/* The Core Engine */}
      <ParticleSystem isAttracting={isAttracting} />
      
      {/* Background Ambience */}
      <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_50%_50%,rgba(6,182,212,0.05)_0%,transparent_70%)]" />
    </div>
  );
};

export default App;
