import React, { useRef, useState, useEffect } from 'react';
import { Experience } from './components/Experience';
import { useStore } from './store';
import { AppState } from './types';
import { generateHolidayCaption } from './services/geminiService';

const App: React.FC = () => {
  const mode = useStore((s) => s.mode);
  const setMode = useStore((s) => s.setMode);
  const addPolaroid = useStore((s) => s.addPolaroid);
  const clearPolaroids = useStore((s) => s.clearPolaroids);
  const updateCaption = useStore((s) => s.updatePolaroidCaption);
  const activeId = useStore((s) => s.activePolaroidId);
  const setActiveId = useStore((s) => s.setActivePolaroidId);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [videoStream, setVideoStream] = useState<MediaStream | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const hasClearedRef = useRef(false);

  // Hand gesture simulation via mouse/toggle for robust demo
  const toggleMode = () => {
    setMode(mode === AppState.FORMED ? AppState.CHAOS : AppState.FORMED);
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files && files.length > 0) {
      setAnalyzing(true);
      
      // Clear default/previous photos on first user upload of the session
      if (!hasClearedRef.current) {
        clearPolaroids();
        hasClearedRef.current = true;
      }

      const fileArray = Array.from(files);
      const promises = fileArray.map((file: File) => {
        return new Promise<void>((resolve) => {
          const reader = new FileReader();
          reader.onload = async (e) => {
            const result = e.target?.result as string;
            // Generate a unique ID to ensure we can match the caption later
            const uniqueId = `p-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
            
            addPolaroid(result, uniqueId);
            
            // Gemini Analysis
            try {
                const base64Data = result.split(',')[1];
                // Non-blocking caption generation
                generateHolidayCaption(base64Data).then(caption => {
                    updateCaption(uniqueId, caption);
                });
            } catch (error) {
                console.error("Caption generation failed", error);
            }
            resolve();
          };
          reader.readAsDataURL(file);
        });
      });

      await Promise.all(promises);
      setAnalyzing(false);
    }
  };

  // Basic Camera Setup (Visual only for requirement, logic mocked via button for stability)
  const startCamera = async () => {
      try {
          const stream = await navigator.mediaDevices.getUserMedia({ video: true });
          setVideoStream(stream);
          if (videoRef.current) {
              videoRef.current.srcObject = stream;
          }
      } catch (err) {
          console.error("Camera access denied", err);
      }
  };

  useEffect(() => {
    if (videoStream && videoRef.current) {
        videoRef.current.play();
    }
  }, [videoStream]);

  return (
    <div className="w-full h-screen relative bg-[#01150f]">
      {/* 3D Scene */}
      <div className="absolute inset-0 z-0">
        <Experience />
      </div>

      {/* Luxury Title Overlay */}
      <div className="absolute top-0 left-0 w-full p-8 pointer-events-none z-10 flex flex-col items-center">
        <h1 className="luxury-font text-5xl md:text-7xl text-[#D4AF37] tracking-widest uppercase drop-shadow-[0_0_15px_rgba(212,175,55,0.8)]">
          Merry Christmas
        </h1>
        <p className="script-font text-white/80 text-xl mt-2 italic">The Grand Luxury Interactive Tree</p>
      </div>

      {/* Controls & UI - Moved to Bottom Right */}
      <div className="absolute bottom-8 right-8 flex flex-col items-end gap-4 z-20 pointer-events-auto">
        
        {/* State Toggle */}
        <button 
          onClick={toggleMode}
          className="bg-[#D4AF37] hover:bg-[#F4CF57] text-[#023020] px-8 py-3 rounded-full font-bold luxury-font tracking-wider shadow-[0_0_20px_rgba(212,175,55,0.4)] transition-all transform hover:scale-105 active:scale-95"
        >
          {mode === AppState.FORMED ? "UNLEASH CHAOS (OPEN HAND)" : "FORM TREE (CLOSE HAND)"}
        </button>

        <div className="flex gap-4">
             {/* Upload Photo */}
            <input 
            type="file" 
            ref={fileInputRef} 
            className="hidden" 
            accept="image/*" 
            multiple
            onChange={handleFileUpload} 
            />
            <button 
            onClick={() => fileInputRef.current?.click()}
            disabled={analyzing}
            className="bg-white/10 backdrop-blur-md border border-[#D4AF37]/50 text-[#D4AF37] px-6 py-2 rounded-lg hover:bg-white/20 transition-all flex items-center gap-2"
            >
            {analyzing ? (
                <span className="animate-pulse">✨ Processing Photos...</span>
            ) : (
                <>📸 Add Photos</>
            )}
            </button>

            {/* Camera Toggle */}
            <button 
                onClick={startCamera}
                className={`bg-white/10 backdrop-blur-md border border-[#D4AF37]/50 text-[#D4AF37] px-6 py-2 rounded-lg hover:bg-white/20 transition-all ${videoStream ? 'opacity-50' : ''}`}
            >
                {videoStream ? "Camera Active" : "Enable Camera"}
            </button>
        </div>

        <p className="text-white/40 text-xs mt-2 text-right">
            Click photos to bring them into focus.<br/>Hover to separate branches.
        </p>
      </div>

      {/* Webcam Preview (Small) */}
      {videoStream && (
          <div className="absolute top-4 right-4 w-32 h-24 bg-black/50 border-2 border-[#D4AF37] rounded overflow-hidden z-30 transform scale-x-[-1]">
              <video ref={videoRef} className="w-full h-full object-cover" muted />
          </div>
      )}

      {/* Close View Button */}
      {activeId && (
        <div className="absolute inset-0 flex items-center justify-center z-40 pointer-events-none">
            <div className="absolute bottom-20 pointer-events-auto">
                 <button 
                    onClick={() => setActiveId(null)}
                    className="bg-black/50 text-white px-6 py-2 rounded-full hover:bg-black/70 border border-white/20 font-bold tracking-widest uppercase luxury-font"
                >
                    Return to Tree
                </button>
            </div>
        </div>
      )}
    </div>
  );
};

export default App;