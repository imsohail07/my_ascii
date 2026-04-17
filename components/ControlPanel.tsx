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
    <div className="absolute bottom-0 left-0 w-full pb-6 px-4 z-40 pointer-events-none flex justify-center">
      <div className="flex flex-row flex-wrap gap-8 justify-center items-end text-green-500 text-[10px] font-mono pointer-events-auto drop-shadow-[0_2px_2px_rgba(0,0,0,0.9)]">
        
        {/* Sliders Box */}
        <div className="flex flex-row gap-6">
            {/* Font Size */}
            <div className="flex flex-col gap-2 w-28 sm:w-32">
                <div className="flex justify-between items-center opacity-80">
                    <div className="flex items-center gap-2"><Type className="w-3 h-3" /><label>FONT SIZE</label></div>
                    <span>{options.fontSize}px</span>
                </div>
                <input 
                    type="range" min="6" max="24" value={options.fontSize} 
                    onChange={(e) => handleChange('fontSize', Number(e.target.value))}
                    className="accent-green-500 h-1 bg-green-900/50 rounded-lg appearance-none cursor-pointer border border-green-900"
                />
            </div>

            {/* Brightness */}
            <div className="flex flex-col gap-2 w-28 sm:w-32">
                <div className="flex justify-between items-center opacity-80">
                    <div className="flex items-center gap-2"><Sliders className="w-3 h-3" /><label>GAIN</label></div>
                    <span>{options.brightness.toFixed(1)}</span>
                </div>
                <input 
                    type="range" min="0.5" max="2.0" step="0.1" value={options.brightness} 
                    onChange={(e) => handleChange('brightness', Number(e.target.value))}
                    className="accent-green-500 h-1 bg-green-900/50 rounded-lg appearance-none cursor-pointer border border-green-900"
                />
            </div>

            {/* Contrast */}
            <div className="flex flex-col gap-2 w-28 sm:w-32">
                <div className="flex justify-between items-center opacity-80">
                    <div className="flex items-center gap-2"><Monitor className="w-3 h-3" /><label>CONTRAST</label></div>
                    <span>{options.contrast.toFixed(1)}</span>
                </div>
                <input 
                    type="range" min="0.5" max="3.0" step="0.1" value={options.contrast} 
                    onChange={(e) => handleChange('contrast', Number(e.target.value))}
                    className="accent-green-500 h-1 bg-green-900/50 rounded-lg appearance-none cursor-pointer border border-green-900"
                />
            </div>
        </div>

        {/* Buttons Box */}
        <div className="flex flex-row gap-6">
            {/* Color Mode */}
            <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2 opacity-80"><Palette className="w-3 h-3" /><span>MODE</span></div>
                <div className="flex gap-1">
                    {(['matrix', 'bw', 'retro', 'color'] as const).map(mode => (
                        <button
                            key={mode}
                            onClick={() => handleModeChange('colorMode', mode)}
                            className={`px-3 py-1.5 border ${options.colorMode === mode ? 'bg-green-500 text-black border-green-500' : 'bg-black/60 border-green-900/80 text-green-500 hover:border-green-500/80'} text-[9px] uppercase transition-all font-bold backdrop-blur-md`}
                        >
                            {mode}
                        </button>
                    ))}
                </div>
            </div>

            {/* Density Map */}
            <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2 opacity-80"><Type className="w-3 h-3" /><span>CHARSET</span></div>
                <div className="flex gap-1">
                    {(Object.keys(DENSITY_MAPS) as Array<keyof typeof DENSITY_MAPS>).map(mode => (
                        <button
                            key={mode}
                            onClick={() => handleModeChange('density', mode)}
                            className={`px-3 py-1.5 border ${options.density === mode ? 'bg-green-500 text-black border-green-500' : 'bg-black/60 border-green-900/80 text-green-500 hover:border-green-500/80'} text-[9px] uppercase transition-all font-bold backdrop-blur-md`}
                        >
                            {mode}
                        </button>
                    ))}
                </div>
            </div>
        </div>

      </div>
    </div>
  );
};