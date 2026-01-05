
import React, { useEffect, useRef, useState, useImperativeHandle, forwardRef } from 'react';
import WaveSurfer from 'https://unpkg.com/wavesurfer.js@7/dist/wavesurfer.esm.js';
import { SentimentSegment } from '../types';

interface AudioWaveformProps {
  url: string;
  sentiment?: SentimentSegment[];
}

const AudioWaveform = forwardRef(({ url, sentiment }: AudioWaveformProps, ref) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [wavesurfer, setWavesurfer] = useState<any>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [duration, setDuration] = useState('0:00');
  const [currentTime, setCurrentTime] = useState('0:00');

  useImperativeHandle(ref, () => ({
    seekTo: (seconds: number) => {
      if (wavesurfer) {
        const duration = wavesurfer.getDuration();
        wavesurfer.setTime(seconds);
        wavesurfer.play();
      }
    }
  }));

  useEffect(() => {
    if (!containerRef.current) return;

    const ws = WaveSurfer.create({
      container: containerRef.current,
      waveColor: '#e2e8f0',
      progressColor: '#3b82f6',
      cursorColor: '#2563eb',
      barWidth: 2,
      barRadius: 3,
      height: 80,
      normalize: true,
    });

    ws.load(url);
    ws.on('ready', () => setDuration(formatTime(ws.getDuration())));
    ws.on('audioprocess', () => setCurrentTime(formatTime(ws.getCurrentTime())));
    ws.on('play', () => setIsPlaying(true));
    ws.on('pause', () => setIsPlaying(false));

    setWavesurfer(ws);
    return () => ws.destroy();
  }, [url]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getSentimentColor = (type: string) => {
    switch (type) {
      case 'positive': return 'bg-emerald-400';
      case 'negative': return 'bg-rose-400';
      default: return 'bg-amber-300';
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
      <div ref={containerRef} className="mb-1" />
      
      {/* Sentiment Heatmap */}
      {sentiment && (
        <div className="flex w-full h-2 rounded-full overflow-hidden mb-6 bg-slate-100">
          {sentiment.map((seg, i) => (
            <div 
              key={i} 
              style={{ width: `${seg.endPercentage - seg.startPercentage}%` }}
              className={`${getSentimentColor(seg.sentiment)} h-full opacity-80`}
              title={seg.sentiment}
            />
          ))}
        </div>
      )}

      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <button
            onClick={() => wavesurfer?.playPause()}
            className="w-10 h-10 flex items-center justify-center rounded-full bg-blue-600 text-white hover:bg-blue-700 transition-shadow shadow-md"
          >
            <i className={`fa-solid ${isPlaying ? 'fa-pause' : 'fa-play'}`}></i>
          </button>
          <div className="text-xs font-mono font-bold text-slate-500">{currentTime} / {duration}</div>
        </div>
        <div className="flex items-center space-x-6">
           <div className="flex items-center space-x-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              <span className="flex items-center"><span className="w-2 h-2 rounded-full bg-emerald-400 mr-1"></span> Pos</span>
              <span className="flex items-center"><span className="w-2 h-2 rounded-full bg-rose-400 mr-1"></span> Neg</span>
           </div>
           <div className="flex space-x-1">
             <button onClick={() => wavesurfer?.skip(-5)} className="p-2 text-slate-400 hover:text-blue-600"><i className="fa-solid fa-rotate-left"></i></button>
             <button onClick={() => wavesurfer?.skip(5)} className="p-2 text-slate-400 hover:text-blue-600"><i className="fa-solid fa-rotate-right"></i></button>
           </div>
        </div>
      </div>
    </div>
  );
});

export default AudioWaveform;
