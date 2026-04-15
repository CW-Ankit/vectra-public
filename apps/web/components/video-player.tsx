"use client";

import React, { useState, useRef, useEffect } from 'react';
import { 
  Play, 
  Pause, 
  Volume2, 
  VolumeX, 
  Maximize, 
  Minimize, 
  Settings, 
  RotateCcw, 
  RotateCw,
  Captions,
  Loader2,
  ChevronRight
} from 'lucide-react';
import { Button } from './ui/button';
import { cn } from '@/lib/utils';

interface VideoPlayerProps {
  originalUrl: string;
  filename: string;
  qualities?: Record<string, { fileId: string }>;
}

export function VideoPlayer({ originalUrl, filename, qualities }: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [quality, setQuality] = useState<'144p' | '360p' | 'original'>('original');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [currentSrc, setCurrentSrc] = useState(originalUrl);
  
  const controlsTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Handle Quality URL Fetching
  const fetchQualityUrl = async (newQuality: typeof quality) => {
    if (newQuality === 'original') {
      setCurrentSrc(originalUrl);
      return;
    }

    const qualityData = qualities?.[newQuality];
    if (!qualityData) return;

    setIsLoading(true);
    try {
      const response = await fetch(`/api/files/download?fileId=${qualityData.fileId}&direct=true`);
      const data = await response.json();
      if (data.success) {
        setCurrentSrc(data.url);
      }
    } catch (error) {
      console.error("Failed to fetch quality URL:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handleTimeUpdate = () => setCurrentTime(video.currentTime);
    const handleDurationChange = () => setDuration(video.duration);
    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);
    const handleWaiting = () => setIsLoading(true);
    const handleCanPlay = () => setIsLoading(false);

    video.addEventListener('timeupdate', handleTimeUpdate);
    video.addEventListener('durationchange', handleDurationChange);
    video.addEventListener('play', handlePlay);
    video.addEventListener('pause', handlePause);
    video.addEventListener('waiting', handleWaiting);
    video.addEventListener('canplay', handleCanPlay);

    return () => {
      video.removeEventListener('timeupdate', handleTimeUpdate);
      video.removeEventListener('durationchange', handleDurationChange);
      video.removeEventListener('play', handlePlay);
      video.removeEventListener('pause', handlePause);
      video.removeEventListener('waiting', handleWaiting);
      video.removeEventListener('canplay', handleCanPlay);
    };
  }, []);

  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) videoRef.current.pause();
      else videoRef.current.play();
    }
  };

  const toggleMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const time = parseFloat(e.target.value);
    if (videoRef.current) {
      videoRef.current.currentTime = time;
      setCurrentTime(time);
    }
  };

  const toggleFullscreen = () => {
    if (!containerRef.current) return;

    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
  };

  const handleMouseMove = () => {
    setShowControls(true);
    if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
    controlsTimeoutRef.current = setTimeout(() => {
      if (isPlaying && !isSettingsOpen) setShowControls(false);
    }, 3000);
  };

  const changeQuality = async (newQuality: typeof quality) => {
    const currentTimeAtSwitch = videoRef.current?.currentTime || 0;
    const wasPlaying = isPlaying;
    
    setQuality(newQuality);
    setIsSettingsOpen(false);
    await fetchQualityUrl(newQuality);
    
    // Video will reload due to key change
    setTimeout(() => {
      if (videoRef.current) {
        videoRef.current.currentTime = currentTimeAtSwitch;
        if (wasPlaying) videoRef.current.play();
      }
    }, 150);
  };

  return (
    <div 
      ref={containerRef}
      className="relative w-full h-full bg-black group overflow-hidden rounded-xl flex items-center justify-center select-none shadow-2xl"
      onMouseMove={handleMouseMove}
      onMouseLeave={() => isPlaying && setShowControls(false)}
    >
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center z-20 bg-black/20 backdrop-blur-[2px]">
          <Loader2 className="h-12 w-12 text-primary animate-spin" />
        </div>
      )}

      <video
        ref={videoRef}
        key={quality}
        src={currentSrc}
        className="w-full h-full object-contain cursor-pointer"
        onClick={togglePlay}
        playsInline
      />

      {/* Overlay controls */}
      <div className={cn(
        "absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/40 transition-opacity duration-300 flex flex-col justify-between z-10",
        showControls ? "opacity-100" : "opacity-0"
      )}>
        {/* Top bar */}
        <div className="p-4 flex items-center justify-between">
          <h3 className="text-white text-sm font-medium truncate drop-shadow-md">{filename}</h3>
          <div className="flex items-center gap-2">
            <span className="bg-primary/20 backdrop-blur-md border border-white/10 px-2 py-0.5 rounded text-[10px] font-bold text-primary uppercase">
              {quality}
            </span>
          </div>
        </div>

        {/* Center play/pause large button */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          {isPlaying ? null : (
            <div className="h-20 w-20 bg-primary/20 backdrop-blur-sm rounded-full flex items-center justify-center border border-white/20 scale-110 animate-in zoom-in-75">
              <Play className="h-10 w-10 text-white fill-white ml-1" />
            </div>
          )}
        </div>

        {/* Bottom controls */}
        <div className="p-4 space-y-3">
          {/* Progress bar */}
          <div className="relative group/progress">
            <input
              type="range"
              min={0}
              max={duration || 0}
              value={currentTime}
              onChange={handleSeek}
              className="w-full h-1 bg-white/20 rounded-full appearance-none cursor-pointer accent-primary hover:h-1.5 transition-all"
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button onClick={togglePlay} className="text-white hover:text-primary transition-colors">
                {isPlaying ? <Pause className="h-5 w-5 fill-current" /> : <Play className="h-5 w-5 fill-current" />}
              </button>
              
              <div className="flex items-center gap-2 group/volume">
                <button onClick={toggleMute} className="text-white hover:text-primary transition-colors">
                  {isMuted || volume === 0 ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
                </button>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.1}
                  value={isMuted ? 0 : volume}
                  onChange={(e) => {
                    const val = parseFloat(e.target.value);
                    setVolume(val);
                    if (videoRef.current) videoRef.current.volume = val;
                    if (val > 0) setIsMuted(false);
                  }}
                  className="w-0 group-hover/volume:w-20 transition-all duration-300 appearance-none bg-white/20 h-1 rounded-full accent-white"
                />
              </div>

              <span className="text-white text-xs font-medium font-mono">
                {formatTime(currentTime)} / {formatTime(duration)}
              </span>
            </div>

            <div className="flex items-center gap-4">
              <div className="relative">
                <button 
                  onClick={() => setIsSettingsOpen(!isSettingsOpen)} 
                  className={cn("text-white hover:text-primary transition-all", isSettingsOpen && "rotate-45 text-primary")}
                >
                  <Settings className="h-5 w-5" />
                </button>

                {isSettingsOpen && (
                  <div className="absolute bottom-full right-0 mb-4 w-48 bg-background/95 backdrop-blur-xl border rounded-xl shadow-2xl overflow-hidden p-1 animate-in slide-in-from-bottom-2">
                    <div className="p-2 border-b">
                      <p className="text-[10px] font-bold uppercase text-muted-foreground px-2">Quality</p>
                    </div>
                    {([ '144p', '360p', 'original'] as const).map((q) => {
                      const isAvailable = q === 'original' || (qualities && qualities[q]);
                      return (
                        <button
                          key={q}
                          onClick={() => isAvailable && changeQuality(q)}
                          className={cn(
                            "w-full text-left px-3 py-2 text-xs rounded-lg flex items-center justify-between transition-colors",
                            quality === q ? "bg-primary text-primary-foreground" : "hover:bg-muted",
                            !isAvailable && "opacity-30 cursor-not-allowed"
                          )}
                          disabled={!isAvailable}
                        >
                          <span className="flex items-center gap-2">
                            {q === 'original' ? 'Original (Full)' : q}
                            {!isAvailable && <span className="text-[8px] opacity-70">(Processing...)</span>}
                          </span>
                          {quality === q && <ChevronRight className="h-3 w-3" />}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <button className="text-white/40 cursor-not-allowed">
                <Captions className="h-5 w-5" />
              </button>

              <button onClick={toggleFullscreen} className="text-white hover:text-primary transition-colors">
                {isFullscreen ? <Minimize className="h-5 w-5" /> : <Maximize className="h-5 w-5" />}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
