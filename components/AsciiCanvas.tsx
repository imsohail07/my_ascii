import React, { useRef, useEffect, useState } from 'react';
import { AsciiOptions } from '../types';
import { getAsciiChar } from '../utils/asciiConverter';
import { playStartupSound, playScanSound, startAmbientHum, stopAmbientHum } from '../utils/soundEffects';
import { ScanEye, Camera } from 'lucide-react';

interface AsciiCanvasProps {
  options: AsciiOptions;
  onCapture: (imageData: string) => void;
}

export const AsciiCanvas: React.FC<AsciiCanvasProps> = ({ options, onCapture }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const hiddenCanvasRef = useRef<HTMLCanvasElement>(null); // For processing pixels
  const prevFrameRef = useRef<Float32Array | null>(null); // Store previous frame for smoothing
  const animationRef = useRef<number>();
  const [error, setError] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);

  useEffect(() => {
    let stream: MediaStream | null = null;

    const startCamera = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ 
          video: { 
            width: { ideal: 640 }, 
            height: { ideal: 480 }, 
            facingMode: 'user' 
          } 
        });
        
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(e => console.error("Play error:", e));
          playStartupSound();
          startAmbientHum();
        }
      } catch (err) {
        console.error("Error accessing camera:", err);
        setError("Unable to access camera. Please allow permissions.");
      }
    };

    startCamera();

    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
      stopAmbientHum();
    };
  }, []);

  // Handle Canvas Resizing
  useEffect(() => {
    const handleResize = () => {
        if (canvasRef.current) {
            const parent = canvasRef.current.parentElement;
            if (parent) {
                canvasRef.current.width = parent.clientWidth;
                canvasRef.current.height = parent.clientHeight;
            } else {
                canvasRef.current.width = window.innerWidth;
                canvasRef.current.height = window.innerHeight;
            }
        }
    };
    window.addEventListener('resize', handleResize);
    handleResize();
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    prevFrameRef.current = null;
  }, [options.fontSize]);

  useEffect(() => {
    const renderLoop = () => {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const hiddenCanvas = hiddenCanvasRef.current;
      
      if (!video || !canvas || !hiddenCanvas || video.readyState < 2) {
        animationRef.current = requestAnimationFrame(renderLoop);
        return;
      }

      const ctx = canvas.getContext('2d', { alpha: false });
      const hiddenCtx = hiddenCanvas.getContext('2d', { willReadFrequently: true });

      if (!ctx || !hiddenCtx) {
          animationRef.current = requestAnimationFrame(renderLoop);
          return;
      }

      // Determine precise character width from font
      ctx.font = `${options.fontSize}px 'JetBrains Mono', monospace`;
      ctx.textBaseline = 'top';
      const actualCharWidth = ctx.measureText('M').width || (options.fontSize * 0.6);

      // Determine processing resolution
      const charWidth = actualCharWidth;
      const charHeight = options.fontSize;
      
      const cols = Math.ceil(canvas.width / charWidth);
      const rows = Math.ceil(canvas.height / charHeight);

      if (cols <= 0 || rows <= 0) {
        animationRef.current = requestAnimationFrame(renderLoop);
        return;
      }

      if (hiddenCanvas.width !== cols || hiddenCanvas.height !== rows) {
        hiddenCanvas.width = cols;
        hiddenCanvas.height = rows;
        prevFrameRef.current = null;
      }

      hiddenCtx.save();
      hiddenCtx.translate(cols, 0);
      hiddenCtx.scale(-1, 1);
      hiddenCtx.drawImage(video, 0, 0, cols, rows);
      hiddenCtx.restore();
      
      const frameData = hiddenCtx.getImageData(0, 0, cols, rows);
      const data = frameData.data;

      // --- TEMPORAL SMOOTHING ---
      const pixelCount = data.length;
      if (!prevFrameRef.current || prevFrameRef.current.length !== pixelCount) {
        prevFrameRef.current = new Float32Array(pixelCount);
        for(let i=0; i<pixelCount; i++) prevFrameRef.current[i] = data[i];
      }

      const prev = prevFrameRef.current;
      const inertia = options.temporalSmoothing; 

      for (let i = 0; i < pixelCount; i++) {
        const target = data[i];
        const current = prev[i];
        const newValue = current + (target - current) * (1 - inertia);
        prev[i] = newValue;
        data[i] = newValue;
      }

      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.font = `${options.fontSize}px 'JetBrains Mono', monospace`;
      ctx.textBaseline = 'top';

      const contrastFactor = (259 * (options.contrast * 255 + 255)) / (255 * (259 - options.contrast * 255));

      if (options.colorMode === 'color') {
          for (let y = 0; y < rows; y++) {
            for (let x = 0; x < cols; x++) {
                const offset = (y * cols + x) * 4;
                const r = data[offset];
                const g = data[offset + 1];
                const b = data[offset + 2];
                let brightness = 0.2126 * r + 0.7152 * g + 0.0722 * b;
                brightness = contrastFactor * (brightness - 128) + 128;
                brightness *= options.brightness;
                brightness = Math.max(0, Math.min(255, brightness));

                const char = getAsciiChar(brightness, options.density);
                ctx.fillStyle = `rgb(${r},${g},${b})`;
                ctx.fillText(char, x * charWidth, y * charHeight);
            }
          }
      } else {
          if (options.colorMode === 'matrix') ctx.fillStyle = '#00ff41';
          else if (options.colorMode === 'retro') ctx.fillStyle = '#ffb000';
          else ctx.fillStyle = '#ffffff';

          for (let y = 0; y < rows; y++) {
            let rowText = "";
            for (let x = 0; x < cols; x++) {
                const offset = (y * cols + x) * 4;
                const r = data[offset];
                const g = data[offset + 1];
                const b = data[offset + 2];
                let brightness = 0.2126 * r + 0.7152 * g + 0.0722 * b;
                brightness = contrastFactor * (brightness - 128) + 128;
                brightness *= options.brightness;
                brightness = Math.max(0, Math.min(255, brightness));
                rowText += getAsciiChar(brightness, options.density);
            }
            ctx.fillText(rowText, 0, y * charHeight);
          }
      }

      animationRef.current = requestAnimationFrame(renderLoop);
    };

    animationRef.current = requestAnimationFrame(renderLoop);
    return () => {
        if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [options]);

  const handleCaptureClick = () => {
    if (canvasRef.current) {
        setIsScanning(true);
        playScanSound();
        const dataUrl = canvasRef.current.toDataURL('image/png');
        
        // Brief visual delay for scanning feel
        setTimeout(() => {
            onCapture(dataUrl);
            setIsScanning(false);
        }, 800);
    }
  };

  const handleScreenshotClick = () => {
    if (canvasRef.current) {
      playScanSound();
      const dataUrl = canvasRef.current.toDataURL('image/png');
      const link = document.createElement('a');
      link.href = dataUrl;
      link.download = `cyber_ascii_${Date.now()}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  return (
    <div className="relative w-full h-full bg-black">
        {error && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/95 text-red-500 z-50 p-8 text-center border-2 border-red-900 border-dashed">
                <div className="animate-pulse">
                    <p className="text-2xl font-bold mb-2 uppercase">Camera Authorization Required</p>
                    <p className="text-xs opacity-70">Initialize optical link permissions to proceed...</p>
                </div>
            </div>
        )}
        
        <video ref={videoRef} className="absolute top-0 left-0 opacity-0 pointer-events-none -z-10 w-1 h-1" playsInline autoPlay muted />
        <canvas ref={hiddenCanvasRef} className="hidden" />
        <canvas ref={canvasRef} className="block w-full h-full" />

        {/* Local Scanline feedback */}
        {isScanning && (
            <div className="absolute inset-0 z-50 pointer-events-none">
                <div className="absolute top-0 left-0 w-full h-full bg-green-500/10 animate-pulse" />
                <div className="absolute top-0 left-0 w-full h-1 bg-green-400 shadow-[0_0_20px_#0f0] animate-[scan_0.8s_linear_infinite]" />
            </div>
        )}
        
        {/* Floating Controls Container - Responsive */}
        <div className="absolute bottom-6 sm:bottom-12 left-1/2 transform -translate-x-1/2 flex items-center gap-4 sm:gap-8 z-40">
            <button 
                onClick={handleScreenshotClick}
                className="bg-black/60 hover:bg-green-900/80 text-green-400 border border-green-500/30 p-3 sm:p-4 rounded-full backdrop-blur-md transition-all cyber-button hover:shadow-[0_0_15px_rgba(0,255,0,0.2)]"
                title="Save Snapshot"
            >
                <Camera className="w-5 h-5 sm:w-6 sm:h-6" />
            </button>

            <button 
                onClick={handleCaptureClick}
                disabled={isScanning}
                className="bg-green-500/20 hover:bg-green-500/40 text-green-400 border border-green-500/50 p-5 sm:p-7 rounded-full backdrop-blur-md transition-all cyber-button group relative hover:shadow-[0_0_25px_rgba(0,255,0,0.4)] disabled:opacity-50"
                title="Scan & Analyze"
            >
                {!isScanning && <div className="absolute inset-0 rounded-full border border-green-500 opacity-50 animate-ping"></div>}
                <ScanEye className={`w-8 h-8 sm:w-10 sm:h-10 ${isScanning ? 'animate-pulse' : ''}`} />
            </button>
        </div>
    </div>
  );
};