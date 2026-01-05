
import React, { useState } from 'react';
import { AuditReport, TranscriptItem, AnalysisType } from '../types';

interface AuditDashboardProps {
  report: AuditReport;
  onSeek: (seconds: number) => void;
  onRunAnalysis: (type: AnalysisType) => void;
  isAnalyzing: boolean;
}

const AuditDashboard: React.FC<AuditDashboardProps> = ({ report, onSeek, onRunAnalysis, isAnalyzing }) => {
  const [activeTab, setActiveTab] = useState<AnalysisType | 'selector'>('selector');
  const [searchTerm, setSearchTerm] = useState('');

  const filteredTranscript = (report.transcript || []).filter(item => 
    item.text.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.speaker.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const ModuleCard = ({ type, title, desc, icon, color }: any) => (
    <button 
      onClick={() => { setActiveTab(type); if (!report[type as keyof AuditReport]) onRunAnalysis(type); }}
      disabled={isAnalyzing}
      className={`group p-6 rounded-2xl border-2 transition-all text-left relative overflow-hidden h-full flex flex-col ${
        activeTab === type ? `border-${color}-500 bg-${color}-50/30` : 'border-slate-100 bg-white hover:border-slate-300'
      }`}
    >
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 transition-transform group-hover:scale-110 ${
        activeTab === type ? `bg-${color}-500 text-white` : 'bg-slate-100 text-slate-400'
      }`}>
        <i className={`fa-solid ${icon} text-lg`}></i>
      </div>
      <h4 className="font-bold text-slate-800 mb-2">{title}</h4>
      <p className="text-xs text-slate-500 leading-relaxed flex-1">{desc}</p>
      
      {report[type as keyof AuditReport] && (
        <div className="mt-4 flex items-center text-[10px] font-black uppercase text-emerald-600">
           <i className="fa-solid fa-circle-check mr-1"></i> Data Ready
        </div>
      )}
    </button>
  );

  return (
    <div className="flex flex-col h-full bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
      {/* Tab Navigation */}
      <div className="flex bg-slate-50 border-b border-slate-200">
        <button 
          onClick={() => setActiveTab('selector')}
          className={`px-6 py-4 text-xs font-bold uppercase tracking-widest ${activeTab === 'selector' ? 'text-blue-600 bg-white border-r border-slate-200' : 'text-slate-400'}`}
        >
          Modules
        </button>
        {['transcript', 'trends', 'compliance'].map((type) => (
          <button
            key={type}
            onClick={() => setActiveTab(type as any)}
            className={`flex-1 py-4 text-xs font-bold uppercase tracking-widest transition-colors ${
              activeTab === type 
                ? 'text-blue-600 border-b-2 border-blue-600 bg-white' 
                : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            {type}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar">
        {activeTab === 'selector' && (
          <div className="p-8">
            <h3 className="text-2xl font-black text-slate-900 mb-2">Analysis Workspace</h3>
            <p className="text-slate-500 text-sm mb-8">Select a specialized module to begin deep processing of the showroom audio.</p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <ModuleCard 
                type="transcript" 
                title="Interactive Transcript" 
                desc="Exhaustive high-density verbatim text. Staff-only performance tagging."
                icon="fa-message"
                color="blue"
              />
              <ModuleCard 
                type="trends" 
                title="Behavioral Trends" 
                desc="Detect recurring patterns and speaking habits across the session."
                icon="fa-chart-line"
                color="indigo"
              />
              <ModuleCard 
                type="compliance" 
                title="Compliance Audit" 
                desc="Standardized scorecard analysis for greetings and sales protocol."
                icon="fa-shield-check"
                color="emerald"
              />
            </div>
          </div>
        )}

        {activeTab === 'transcript' && (
          <div className="p-4 md:p-6 h-full flex flex-col">
            {!report.transcript ? (
               <div className="flex-1 flex flex-col items-center justify-center text-center p-10">
                  <div className="w-16 h-16 bg-blue-50 text-blue-500 rounded-full flex items-center justify-center mb-4 animate-pulse">
                     <i className="fa-solid fa-microchip text-2xl"></i>
                  </div>
                  <h4 className="font-bold text-slate-700">Awaiting Dense Transcript</h4>
                  <p className="text-sm text-slate-400 mt-2 max-w-xs">Generate a sentence-by-sentence map of the interaction (Supports up to 45m).</p>
                  <button 
                    onClick={() => onRunAnalysis('transcript')}
                    className="mt-6 px-6 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-200"
                  >
                    Run Detailed Transcript
                  </button>
               </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between sticky top-0 bg-white/95 backdrop-blur-md py-3 z-10 border-b border-slate-100 -mx-6 px-6">
                   <div className="relative flex-1 mr-4">
                      <i className="fa-solid fa-magnifying-glass absolute left-3 top-1/2 -translate-y-1/2 text-slate-300"></i>
                      <input 
                        type="text" 
                        placeholder="Search keywords..."
                        className="w-full pl-9 pr-4 py-1.5 bg-slate-100 border-none rounded-lg text-sm"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                      />
                   </div>
                   <div className="flex space-x-2 text-[9px] font-black uppercase">
                      <span className="flex items-center text-emerald-600 border border-emerald-100 px-2 py-1 rounded bg-emerald-50"><span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mr-1.5"></span> {report.transcript.filter(t => t.flag?.type === 'green').length} Positive</span>
                      <span className="flex items-center text-rose-600 border border-rose-100 px-2 py-1 rounded bg-rose-50"><span className="w-1.5 h-1.5 rounded-full bg-rose-500 mr-1.5"></span> {report.transcript.filter(t => t.flag?.type === 'red').length} Critical</span>
                   </div>
                </div>

                <div className="space-y-1 mt-2">
                  {filteredTranscript.map((item, i) => (
                    <div 
                      key={i} 
                      onClick={() => onSeek(item.seconds)}
                      className={`group flex items-start space-x-3 p-2 rounded-lg cursor-pointer transition-all hover:bg-slate-50 border border-transparent ${
                        item.flag?.type === 'red' ? 'border-rose-100 bg-rose-50/10' : 
                        item.flag?.type === 'green' ? 'border-emerald-100 bg-emerald-50/10' : ''
                      }`}
                    >
                      <div className="w-12 flex-shrink-0 text-[10px] font-mono font-bold text-slate-400 pt-1 text-center bg-slate-50 rounded py-0.5 border border-slate-100">{item.timestamp}</div>
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-0.5">
                          <span className={`text-[10px] font-black uppercase tracking-tighter ${item.speaker.toLowerCase().includes('sales') ? 'text-blue-600' : 'text-slate-400'}`}>
                            {item.speaker}
                          </span>
                          {item.flag && (
                            <span className={`text-[7px] font-bold uppercase px-1.5 py-0 rounded leading-none ${
                              item.flag.type === 'green' ? 'bg-emerald-500 text-white shadow-sm shadow-emerald-200' : 'bg-rose-500 text-white shadow-sm shadow-rose-200'
                            }`}>
                              {item.flag.label}
                            </span>
                          )}
                        </div>
                        <p className="text-[13px] text-slate-700 leading-snug selection:bg-blue-100">{item.text}</p>
                        {item.flag && (
                          <div className={`mt-1.5 p-2 rounded-md text-[10px] border leading-normal shadow-sm ${
                            item.flag.type === 'green' ? 'bg-white border-emerald-100 text-emerald-800' : 'bg-white border-rose-100 text-rose-800'
                          }`}>
                            <span className="font-black uppercase mr-2">{item.flag.type} Analysis:</span>
                            {item.flag.reasoning}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Behavioral Trends & Compliance Tabs remain mostly unchanged but use report safety */}
        {activeTab === 'trends' && (
          <div className="p-8">
            {!report.behavioralPatterns ? (
               <button onClick={() => onRunAnalysis('trends')} className="w-full py-12 border-2 border-dashed border-slate-200 rounded-2xl text-slate-400 font-bold hover:bg-slate-50 transition-colors">
                  Generate Pattern Analysis
               </button>
            ) : (
              <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
                <h3 className="text-xl font-black text-slate-900">Session Behavior Summary</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {report.behavioralPatterns.map((p, i) => (
                    <div key={i} className="p-5 bg-white border border-slate-200 rounded-2xl shadow-sm">
                       <div className="flex justify-between items-start mb-2">
                          <span className="font-bold text-slate-800">{p.name}</span>
                          <span className={`text-[10px] font-black px-2 py-1 rounded-full uppercase ${p.severity === 'high' ? 'bg-rose-100 text-rose-700' : 'bg-slate-100 text-slate-600'}`}>
                            {p.severity} Impact
                          </span>
                       </div>
                       <div className="text-4xl font-black text-slate-900 mb-1">{p.count}</div>
                       <p className="text-xs text-slate-500 leading-relaxed">{p.description}</p>
                    </div>
                  ))}
                </div>
                <div className="bg-slate-900 text-white p-6 rounded-2xl">
                   <h4 className="font-bold text-sm uppercase tracking-widest text-slate-400 mb-4">Practice Strategy</h4>
                   <ul className="space-y-3">
                      {report.coachingPlan?.map((plan, i) => (
                        <li key={i} className="text-sm flex items-start space-x-3">
                           <i className="fa-solid fa-bullseye text-blue-400 mt-1"></i>
                           <span>{plan}</span>
                        </li>
                      ))}
                   </ul>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'compliance' && (
          <div className="p-8">
            {!report.complianceMetrics ? (
               <button onClick={() => onRunAnalysis('compliance')} className="w-full py-12 border-2 border-dashed border-slate-200 rounded-2xl text-slate-400 font-bold hover:bg-slate-50 transition-colors">
                  Run Compliance Scorecard
               </button>
            ) : (
              <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4">
                <div className="flex items-center justify-between">
                   <h3 className="text-2xl font-black text-slate-900">Scorecard Results</h3>
                   <div className="text-right">
                      <div className="text-4xl font-black text-blue-600">{report.overallScore}%</div>
                      <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Total Compliance</div>
                   </div>
                </div>
                
                <div className="space-y-4">
                  {report.complianceMetrics.map((m, i) => (
                    <div key={i} className="p-6 bg-slate-50 rounded-2xl border border-slate-200">
                       <div className="flex justify-between items-center mb-4">
                          <div className="flex items-center space-x-3">
                             <div className="w-10 h-10 bg-white rounded-xl shadow-sm flex items-center justify-center text-slate-400">
                                <i className={`fa-solid ${m.icon}`}></i>
                             </div>
                             <span className="font-bold text-slate-800">{m.label}</span>
                          </div>
                          <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase ${m.passed ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                             {m.passed ? 'Passed' : 'Missed'}
                          </span>
                       </div>
                       <div className="w-full bg-slate-200 h-1 rounded-full mb-3">
                          <div className={`h-full rounded-full transition-all duration-1000 ${m.score > 80 ? 'bg-emerald-500' : 'bg-amber-500'}`} style={{ width: `${m.score}%` }}></div>
                       </div>
                       <p className="text-xs text-slate-500 leading-relaxed italic">Reasoning: {m.reasoning}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {isAnalyzing && (
        <div className="absolute inset-0 bg-white/70 backdrop-blur-[4px] z-50 flex items-center justify-center">
           <div className="bg-white p-10 rounded-3xl shadow-2xl border border-slate-100 text-center max-w-sm animate-in fade-in zoom-in-95">
              <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-6"></div>
              <h4 className="text-xl font-black text-slate-900 mb-2">Analyzing Audio</h4>
              <p className="text-sm text-slate-500">Processing detailed segments. For longer audios (30m+), this may take a moment to generate high-density JSON data.</p>
           </div>
        </div>
      )}
    </div>
  );
};

export default AuditDashboard;
