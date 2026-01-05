
import React, { useState, useRef } from 'react';
import { runModularAnalysis } from './services/gemini';
import { AnalysisState, AuditReport, AnalysisType } from './types';
import AudioWaveform from './components/AudioWaveform';
import AuditDashboard from './components/AuditDashboard';

const App: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const waveformRef = useRef<any>(null);
  const [state, setState] = useState<AnalysisState>({
    isAnalyzing: false,
    activeModule: null,
    report: {},
    error: null,
    progress: 0,
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (selected) {
      setFile(selected);
      setAudioUrl(URL.createObjectURL(selected));
      setState(prev => ({ ...prev, report: {}, error: null }));
    }
  };

  const handleRunAnalysis = async (type: AnalysisType) => {
    if (!file) return;
    setState(prev => ({ ...prev, isAnalyzing: true, activeModule: type }));
    
    try {
      const reader = new FileReader();
      const base64Promise = new Promise<string>((res) => {
        reader.onload = () => res((reader.result as string).split(',')[1]);
      });
      reader.readAsDataURL(file);
      
      const base64 = await base64Promise;
      const result = await runModularAnalysis(base64, file.type, type);
      
      setState(prev => ({
        ...prev,
        isAnalyzing: false,
        activeModule: null,
        report: { ...prev.report, ...result } as AuditReport,
        error: null,
      }));
    } catch (err: any) {
      setState(prev => ({ ...prev, isAnalyzing: false, error: err.message }));
    }
  };

  const handleSeek = (seconds: number) => {
    waveformRef.current?.seekTo(seconds);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-inter selection:bg-blue-100 selection:text-blue-900">
      <header className="bg-white border-b border-slate-200 h-16 flex items-center px-8 justify-between sticky top-0 z-50 shadow-sm">
        <div className="flex items-center space-x-3">
          <div className="w-9 h-9 bg-blue-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-blue-200">
            <i className="fa-solid fa-wave-square"></i>
          </div>
          <span className="text-xl font-black text-slate-800 tracking-tight">AuditWave <span className="text-blue-600">PRO</span></span>
        </div>
        <div className="flex items-center space-x-4">
           <div className="hidden md:flex items-center space-x-2 bg-slate-100 px-3 py-1.5 rounded-full border border-slate-200">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className="text-[9px] font-black text-slate-600 uppercase tracking-widest">Advanced QA Module</span>
           </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full p-4 md:p-8 overflow-hidden">
        {!audioUrl ? (
          <div className="max-w-2xl mx-auto mt-20 text-center animate-in fade-in slide-in-from-bottom-8">
            <h1 className="text-5xl font-black text-slate-900 mb-6 leading-tight">Smarter Audits, <br/><span className="text-blue-600">Faster Insights.</span></h1>
            <p className="text-slate-500 text-lg mb-12 max-w-lg mx-auto leading-relaxed font-medium">Modular showroom analysis with high-density transcripts and behavioral pattern detection powered by Gemini 3 Flash.</p>
            <label className="block group cursor-pointer">
              <div className="border-4 border-dashed border-slate-200 rounded-[32px] p-20 bg-white hover:bg-blue-50/30 hover:border-blue-300 transition-all duration-300 shadow-sm">
                <i className="fa-solid fa-microphone-lines text-6xl text-slate-200 group-hover:text-blue-500 mb-8 transition-colors"></i>
                <h3 className="text-xl font-bold text-slate-700 mb-2">Drop mystery recording here</h3>
                <p className="text-slate-400 text-sm mb-10">Optimized for high-fidelity MP3/WAV</p>
                <div className="inline-flex items-center space-x-3 px-10 py-4 bg-slate-900 text-white font-black rounded-2xl group-hover:bg-blue-600 transition-all shadow-xl shadow-slate-200 group-hover:shadow-blue-200">
                   <span>Start Deep Audit</span>
                   <i className="fa-solid fa-arrow-right"></i>
                </div>
                <input type="file" className="hidden" accept="audio/*" onChange={handleFileChange} />
              </div>
            </label>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 h-full min-h-[700px]">
            {/* Left Column: Media & Controls */}
            <div className="lg:col-span-4 flex flex-col space-y-6">
              <div className="flex items-center justify-between">
                 <button onClick={() => setAudioUrl(null)} className="text-[10px] font-black text-slate-400 uppercase tracking-widest hover:text-red-500 transition-colors flex items-center group">
                    <i className="fa-solid fa-arrow-left mr-2 group-hover:-translate-x-1 transition-transform"></i> 
                    New Analysis
                 </button>
                 <span className="text-[10px] font-mono text-slate-300 truncate max-w-[140px]">{file?.name}</span>
              </div>
              
              <AudioWaveform 
                ref={waveformRef} 
                url={audioUrl} 
                sentiment={state.report?.sentimentTimeline}
              />

              <div className="bg-white p-6 rounded-2xl border border-slate-200">
                 <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-4">Session Stats</h4>
                 <div className="grid grid-cols-2 gap-4">
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                       <div className="text-xl font-black text-slate-800">{state.report?.transcript?.length || 0}</div>
                       <div className="text-[10px] font-bold text-slate-400 uppercase">Segments</div>
                    </div>
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                       <div className="text-xl font-black text-emerald-600">{state.report?.overallScore ?? '--'}%</div>
                       <div className="text-[10px] font-bold text-slate-400 uppercase">Score</div>
                    </div>
                 </div>
              </div>

              <div className="flex-1 bg-slate-900 rounded-[28px] p-8 text-white relative overflow-hidden group shadow-2xl shadow-slate-300">
                 <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:rotate-12 transition-transform">
                    <i className="fa-solid fa-robot text-8xl"></i>
                 </div>
                 <h3 className="text-2xl font-black mb-4 relative z-10">QA Assistant</h3>
                 <p className="text-slate-400 text-sm leading-relaxed mb-8 relative z-10">Select individual modules to the right to trigger targeted audits. The Interactive Transcript module will highlight Red and Green flags for granular coaching.</p>
                 <div className="pt-6 border-t border-slate-800">
                    <div className="flex items-center space-x-3 mb-4">
                       <div className={`w-3 h-3 rounded-full ${state.isAnalyzing ? 'bg-amber-400 animate-pulse' : 'bg-slate-700'}`}></div>
                       <span className="text-xs font-bold text-slate-500">{state.isAnalyzing ? `Running ${state.activeModule}...` : 'Engine Idle'}</span>
                    </div>
                 </div>
              </div>
            </div>

            {/* Right Column: Dynamic Dashboard */}
            <div className="lg:col-span-8 h-full flex flex-col">
              <AuditDashboard 
                report={state.report as AuditReport} 
                onSeek={handleSeek} 
                onRunAnalysis={handleRunAnalysis}
                isAnalyzing={state.isAnalyzing}
              />
            </div>
          </div>
        )}
      </main>

      <footer className="h-10 bg-white border-t border-slate-100 flex items-center justify-center px-8 text-[9px] font-black uppercase tracking-widest text-slate-300">
         Secure Audio End-to-End Processing • Gemini 3 Flash v1.2
      </footer>

      <style>{`
        ::-webkit-scrollbar { width: 6px; height: 6px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 10px; }
        ::-webkit-scrollbar-thumb:hover { background: #cbd5e1; }
        @media print {
          header, footer, .lg\\:col-span-4, .sticky { display: none !important; }
          .lg\\:col-span-8 { width: 100% !important; height: auto !important; }
        }
        @keyframes fade-in { from { opacity: 0; } to { opacity: 1; } }
        .animate-in { animation: fade-in 0.5s ease-out; }
      `}</style>
    </div>
  );
};

export default App;
