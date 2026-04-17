import React from 'react';
import { AsciiOptions, DENSITY_MAPS } from '../types';
import { Sliders, Monitor, Type, Palette, Activity } from 'lucide-react';
import { playButtonSound } from '../utils/soundEffects';

interface ControlPanelProps {
  options: AsciiOptions;
  setOptions: React.Dispatch<React.SetStateAction<AsciiOptions>>;
}

export const ControlPanel: React.FC<ControlPanelProps> = ({ options, setOptions }) => {
  const handleChange = (key: keyof AsciiOptions, value: any) => {
    setOptions(prev => ({ ...prev, [key]: value }));
  };

  const handleModeChange = (key: keyof AsciiOptions, value: any) => {
      playButtonSound();
      handleChange(key, value);
  }

  return (
    <div className="bg-black/90 border-t border-green-900/50 backdrop-blur-xl p-4 sm:p-6 z-30 transition-all duration-300">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row gap-8 justify-between items-start md:items-center text-green-500 text-[10px] sm:text-xs font-mono">
        
        {/* Sliders Container */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 w-full lg:w-auto">
            {/* Font Size */}
            <div className="flex flex-col gap-2">
                <div className="flex justify-between items-center opacity-70">
                    <div className="flex items-center gap-2"><Type className="w-3 h-3" /><label>FONT SIZE</label></div>
                    <span>{options.fontSize}px</span>
                </div>
                <input 
                    type="range" min="6" max="24" value={options.fontSize} 
                    onChange={(e) => handleChange('fontSize', Number(e.target.value))}
                    className="accent-green-500 h-1.5 bg-green-900/40 rounded-lg appearance-none cursor-pointer"
                />
            </div>

            {/* Brightness */}
            <div className="flex flex-col gap-2">
                <div className="flex justify-between items-center opacity-70">
                    <div className="flex items-center gap-2"><Sliders className="w-3 h-3" /><label>GAIN</label></div>
                    <span>{options.brightness.toFixed(1)}</span>
                </div>
                <input 
                    type="range" min="0.5" max="2.0" step="0.1" value={options.brightness} 
                    onChange={(e) => handleChange('brightness', Number(e.target.value))}
                    className="accent-green-500 h-1.5 bg-green-900/40 rounded-lg appearance-none cursor-pointer"
                />
            </div>

            {/* Smoothing */}
            <div className="flex flex-col gap-2">
                <div className="flex justify-between items-center opacity-70">
                    <div className="flex items-center gap-2"><Activity className="w-3 h-3" /><label>SMOOTHING</label></div>
                    <span>{(options.temporalSmoothing * 100).toFixed(0)}%</span>
                </div>
                <input 
                    type="range" min="0" max="0.95" step="0.05" value={options.temporalSmoothing} 
                    onChange={(e) => handleChange('temporalSmoothing', Number(e.target.value))}
                    className="accent-green-500 h-1.5 bg-green-900/40 rounded-lg appearance-none cursor-pointer"
                />
            </div>

            {/* Contrast */}
            <div className="flex flex-col gap-2">
                <div className="flex justify-between items-center opacity-70">
                    <div className="flex items-center gap-2"><Monitor className="w-3 h-3" /><label>CONTRAST</label></div>
                    <span>{options.contrast.toFixed(1)}</span>
                </div>
                <input 
                    type="range" min="0.5" max="3.0" step="0.1" value={options.contrast} 
                    onChange={(e) => handleChange('contrast', Number(e.target.value))}
                    className="accent-green-500 h-1.5 bg-green-900/40 rounded-lg appearance-none cursor-pointer"
                />
            </div>
        </div>

        {/* Buttons & Toggles Container */}
        <div className="flex flex-wrap gap-6 items-end w-full md:w-auto mt-4 md:mt-0 pt-4 md:pt-0 border-t md:border-t-0 border-green-900/30">
            {/* Color Mode */}
            <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2 opacity-70"><Palette className="w-3 h-3" /><span>MODE</span></div>
                <div className="flex gap-1">
                    {(['matrix', 'bw', 'retro', 'color'] as const).map(mode => (
                        <button
                            key={mode}
                            onClick={() => handleModeChange('colorMode', mode)}
                            className={`px-3 py-1.5 border ${options.colorMode === mode ? 'bg-green-500 text-black border-green-500 shadow-[0_0_10px_rgba(0,255,0,0.4)]' : 'bg-transparent border-green-800/50 text-green-700 hover:border-green-500/50'} text-[9px] uppercase transition-all font-bold`}
                        >
                            {mode}
                        </button>
                    ))}
                </div>
            </div>

            {/* Density Map */}
            <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2 opacity-70"><Type className="w-3 h-3" /><span>CHARSET</span></div>
                <div className="flex gap-1">
                    {(Object.keys(DENSITY_MAPS) as Array<keyof typeof DENSITY_MAPS>).map(mode => (
                        <button
                            key={mode}
                            onClick={() => handleModeChange('density', mode)}
                            className={`px-3 py-1.5 border ${options.density === mode ? 'bg-green-500 text-black border-green-500 shadow-[0_0_10px_rgba(0,255,0,0.4)]' : 'bg-transparent border-green-800/50 text-green-700 hover:border-green-500/50'} text-[9px] uppercase transition-all font-bold`}
                        >
                            {mode}
                        </button>
                    ))}
                </div>
            </div>

            {/* CRT Toggle */}
            <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2 opacity-70"><Monitor className="w-3 h-3" /><span>FX</span></div>
                <button
                    onClick={() => handleModeChange('crtEnabled', !options.crtEnabled)}
                    className={`px-4 py-1.5 border ${options.crtEnabled ? 'bg-green-500/20 text-green-400 border-green-500' : 'bg-transparent border-red-900/50 text-red-900'} text-[9px] uppercase transition-all font-bold flex items-center gap-2`}
                >
                    {options.crtEnabled ? 'CRT: ON' : 'CRT: OFF'}
                </button>
            </div>
        </div>

      </div>
    </div>
  );
};