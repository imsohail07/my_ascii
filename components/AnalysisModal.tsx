import React from 'react';
import { AnalysisResult } from '../types';
import { X, ShieldAlert, Cpu, Activity } from 'lucide-react';

interface AnalysisModalProps {
  isOpen: boolean;
  onClose: () => void;
  isLoading: boolean;
  result: AnalysisResult | null;
}

export const AnalysisModal: React.FC<AnalysisModalProps> = ({ isOpen, onClose, isLoading, result }) => {
  const [typedText, setTypedText] = React.useState("");
  const [isTyping, setIsTyping] = React.useState(false);

  React.useEffect(() => {
    if (!isLoading && result?.description) {
      setTypedText("");
      setIsTyping(true);
      let i = 0;
      const fullText = result.description;
      const interval = setInterval(() => {
        setTypedText(fullText.slice(0, i + 1));
        i++;
        if (i >= fullText.length) {
          clearInterval(interval);
          setIsTyping(false);
        }
      }, 30); // 30ms for a snappy high-tech feel
      return () => clearInterval(interval);
    }
  }, [isLoading, result]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md animate-in fade-in duration-300">
      <div className="relative w-full max-w-2xl bg-black border border-green-500 shadow-[0_0_50px_rgba(0,255,0,0.15)] overflow-hidden font-mono glass-morphism">
        
        {/* Scanner Line Animation */}
        {isLoading && (
            <div className="absolute top-0 left-0 w-full h-1 bg-green-500 shadow-[0_0_15px_#0f0] animate-[scan_2s_ease-in-out_infinite]"></div>
        )}

        {/* Header */}
        <div className="bg-green-950/30 p-4 border-b border-green-500/30 flex justify-between items-center">
            <h2 className="text-green-500 text-sm sm:text-lg font-bold flex items-center gap-2 tracking-tighter sm:tracking-normal">
                <Cpu className="w-5 h-5 animate-pulse" />
                NEURAL_LINK: ANALYSIS_REPORT
            </h2>
            <button onClick={onClose} className="text-green-700 hover:text-green-400 transition-colors">
                <X className="w-6 h-6" />
            </button>
        </div>

        {/* Content */}
        <div className="p-4 sm:p-8 text-green-400 min-h-[350px] flex flex-col justify-center">
            {isLoading ? (
                <div className="space-y-6 text-center">
                    <div className="text-2xl animate-pulse tracking-[0.2em]">DECRYPTING...</div>
                    <div className="text-[10px] text-green-700 font-mono space-y-1">
                        <p>BUFFER_STATUS: [||||||||||] 100%</p>
                        <p>ENCRYPTION: AES-X-GOLDEN_EYE</p>
                        <p>SIGNAL_STRENGTH: NOMINAL</p>
                    </div>
                </div>
            ) : result ? (
                <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
                    
                    {/* Threat Level */}
                    <div className="border border-green-900/50 p-4 bg-green-500/5 flex items-center justify-between">
                        <span className="text-[10px] text-green-700 uppercase font-bold">Threat Level Assessment</span>
                        <div className={`text-lg sm:text-xl font-bold flex items-center gap-3 ${
                            result.threatLevel.includes('HIGH') || result.threatLevel.includes('CRITICAL') ? 'text-red-500 shadow-[0_0_10px_rgba(255,0,0,0.3)]' : 'text-green-400'
                        }`}>
                            <ShieldAlert className="w-5 h-5" />
                            {result.threatLevel}
                        </div>
                    </div>

                    {/* Description with Typewriter */}
                    <div className="space-y-3">
                        <h3 className="text-[10px] text-green-700 border-b border-green-900/30 pb-1 font-bold">VISUAL_DATA_INTERPRETATION</h3>
                        <p className={`leading-relaxed text-sm sm:text-base min-h-[4em] ${isTyping ? 'typewriter' : ''}`}>
                            {typedText}
                        </p>
                    </div>

                    {/* Tags */}
                    <div className="space-y-3">
                        <h3 className="text-[10px] text-green-700 border-b border-green-900/30 pb-1 font-bold">RECOGNIZED_PATTERNS</h3>
                        <div className="flex flex-wrap gap-2">
                            {result.tags.map((tag, i) => (
                                <span key={i} className="text-[10px] border border-green-500/20 px-3 py-1 bg-green-500/5 hover:bg-green-500/20 transition-colors uppercase font-bold tracking-wider">
                                    {tag}
                                </span>
                            ))}
                        </div>
                    </div>

                    <div className="pt-6 flex justify-end">
                        <button onClick={onClose} className="text-xs bg-green-600 hover:bg-green-500 text-black px-6 py-2 font-bold uppercase tracking-widest transition-all hover:scale-105 active:scale-95 shadow-[0_0_15px_rgba(0,255,0,0.3)]">
                            Purge Records
                        </button>
                    </div>

                </div>
            ) : (
                <div className="text-center space-y-4">
                    <Activity className="w-12 h-12 text-red-900 mx-auto animate-ping" />
                    <div className="text-red-500 font-bold uppercase tracking-widest">Connection Severed</div>
                </div>
            )}
        </div>

        {/* Footer */}
        <div className="bg-green-950/20 p-3 border-t border-green-500/20 flex justify-between items-center text-[9px] text-green-800 font-bold">
            <div className="flex gap-4">
                <span>NODE_ID: 884-X</span>
                <span>SEC: LEVEL-5</span>
            </div>
            <div className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>
                LINK_STABLE
            </div>
        </div>

      </div>
    </div>
  );
};