import React, { useState, useCallback } from 'react';
import { AsciiCanvas } from './components/AsciiCanvas';
import { ControlPanel } from './components/ControlPanel';
import { AnalysisModal } from './components/AnalysisModal';
import { AsciiOptions, AnalysisResult } from './types';
import { analyzeImage } from './services/geminiService';
import { Camera, Terminal, Zap, ScanEye } from 'lucide-react';
import { playAnalysisStartSound, playAnalysisCompleteSound } from './utils/soundEffects';

const App: React.FC = () => {
  const [options, setOptions] = useState<AsciiOptions>({
    fontSize: 12,
    brightness: 1.0,
    contrast: 1.0,
    colorMode: 'matrix',
    density: 'complex',
    resolution: 0.2, // Factor of window size
    temporalSmoothing: 0.75,
    crtEnabled: true,
  });

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleCapture = useCallback(async (imageData: string) => {
    setIsAnalyzing(true);
    setAnalysisResult(null);
    setIsModalOpen(true);
    playAnalysisStartSound();

    try {
      const result = await analyzeImage(imageData);
      setAnalysisResult(result);
      playAnalysisCompleteSound();
    } catch (error) {
      console.error("Analysis failed:", error);
      setAnalysisResult({
        description: "SYSTEM ERROR: Neural link connection failed.",
        tags: ["ERROR", "OFFLINE"],
        threatLevel: "UNKNOWN"
      });
    } finally {
      setIsAnalyzing(false);
    }
  }, []);

  return (
    <div className="relative w-full h-screen bg-black overflow-hidden flex flex-col">
      {/* Global Visual Overlays */}
      {options.crtEnabled && (
        <>
          <div className="crt-overlay crt-flicker" />
          <div className="scanline" />
        </>
      )}

      {/* Header / HUD - Responsive Version */}
      <header className="absolute top-0 left-0 w-full p-4 z-40 flex flex-col sm:flex-row justify-between items-start sm:items-center pointer-events-none glass-morphism border-b-0">
        <div className="flex items-center gap-2 text-green-500 pointer-events-auto">
          <Terminal className="w-5 h-5 animate-pulse" />
          <h1 className="text-lg sm:text-xl font-bold tracking-widest uppercase">
            CyberAscii<span className="text-[10px] ml-1 opacity-70">v1.1</span>
          </h1>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-2 sm:gap-6 text-[10px] font-mono mt-2 sm:mt-0">
            <div className="flex gap-4">
                <span className="text-green-500/60 uppercase">sys: <span className="text-green-400">ONLINE</span></span>
                <span className="text-green-500/60 uppercase">feed: <span className="text-green-400">ACTIVE</span></span>
            </div>
            <div className="flex gap-4 items-center">
                <span className="text-green-500/60 uppercase hidden md:inline">uptime: {Math.floor(Date.now() / 1000000)}s</span>
                <span className="text-red-500 animate-pulse flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-red-500"></span>
                    LIVE ●
                </span>
            </div>
        </div>
      </header>

      {/* Main Canvas Area */}
      <main className="flex-grow relative z-10">
        <AsciiCanvas options={options} onCapture={handleCapture} />
      </main>

      {/* Controls */}
      <ControlPanel options={options} setOptions={setOptions} />

      {/* Loading/Analysis Modal */}
      {isModalOpen && (
        <AnalysisModal 
          isOpen={isModalOpen} 
          onClose={() => setIsModalOpen(false)} 
          isLoading={isAnalyzing}
          result={analysisResult}
        />
      )}
      
      {/* Decorative overlaid grid background */}
      <div className="absolute inset-0 z-0 pointer-events-none opacity-5 bg-[linear-gradient(rgba(0,255,0,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(0,255,0,0.1)_1px,transparent_1px)] bg-[length:50px_50px]"></div>
    </div>
  );
};

export default App;