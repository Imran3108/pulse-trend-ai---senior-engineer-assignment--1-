
import React, { useState } from 'react';
import { format } from 'date-fns';
import { AppStatus, AnalysisReport, TopicFrequency } from './types';
import { MOCK_REVIEWS_POOL } from './constants';
import { analysisService } from './services/analysisService';
import TrendReport from './components/TrendReport';
import InteractiveReadme from './components/InteractiveReadme';

const App: React.FC = () => {
  const [appLink, setAppLink] = useState('https://play.google.com/store/apps/details?id=in.swiggy.android');
  const [targetDate, setTargetDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [status, setStatus] = useState<AppStatus>(AppStatus.IDLE);
  const [error, setError] = useState<string | null>(null);
  const [report, setReport] = useState<AnalysisReport | null>(null);
  const [isDocsOpen, setIsDocsOpen] = useState(false);

  const generateReport = async () => {
    setStatus(AppStatus.ANALYZING);
    setError(null);
    
    try {
      const daysToAnalyze = 15;
      const end = new Date(targetDate);
      end.setHours(0, 0, 0, 0);

      const allNewTrends: Record<string, {
        counts: Record<string, number>,
        sentiment: 'positive' | 'negative' | 'neutral',
        samples: string[]
      }> = {};

      const taxonomy: string[] = [];

      for (let i = 0; i < daysToAnalyze; i++) {
        const currentDate = new Date(end);
        currentDate.setDate(end.getDate() - i);
        const dateStr = format(currentDate, 'yyyy-MM-dd');
        
        // Generate a random batch of reviews for each day from the pool
        const dailyReviews: string[] = [];
        const batchSize = Math.floor(Math.random() * 8) + 5;
        for (let j = 0; j < batchSize; j++) {
          dailyReviews.push(MOCK_REVIEWS_POOL[Math.floor(Math.random() * MOCK_REVIEWS_POOL.length)]);
        }

        const result = await analysisService.analyzeBatch(dailyReviews);
        
        result.topics.forEach(t => {
          if (!taxonomy.includes(t.name)) taxonomy.push(t.name);
          
          if (!allNewTrends[t.name]) {
            allNewTrends[t.name] = { 
              counts: {}, 
              sentiment: t.sentiment,
              samples: t.samples
            };
          }
          allNewTrends[t.name].counts[dateStr] = (allNewTrends[t.name].counts[dateStr] || 0) + t.count;
          
          // Merge samples
          const existingSamples = new Set(allNewTrends[t.name].samples);
          t.samples.forEach(s => existingSamples.add(s));
          allNewTrends[t.name].samples = Array.from(existingSamples).slice(0, 5);
        });
      }

      const formattedTrends: TopicFrequency[] = Object.keys(allNewTrends).map(topic => ({
        topic,
        counts: allNewTrends[topic].counts,
        sentiment: allNewTrends[topic].sentiment,
        samples: allNewTrends[topic].samples
      }));

      setReport({ targetDate, taxonomy, trends: formattedTrends });
      setStatus(AppStatus.COMPLETED);
    } catch (err) {
      console.error(err);
      setError("Analysis failed. Local engine encountered an unexpected error.");
      setStatus(AppStatus.ERROR);
    }
  };

  return (
    <div className="min-h-screen pb-20 bg-[#f8fafc]">
      <InteractiveReadme isOpen={isDocsOpen} onClose={() => setIsDocsOpen(false)} />
      
      <header className="bg-white/70 backdrop-blur-xl border-b border-gray-100 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-indigo-600 to-violet-700 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-200">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path></svg>
            </div>
            <div>
              <h1 className="text-xl font-black text-gray-900 leading-none">QUANT<span className="text-indigo-600">PULSE</span></h1>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-1">Local Intelligence Engine</p>
            </div>
          </div>
          
          <button 
            onClick={() => setIsDocsOpen(true)}
            className="px-4 py-2 text-xs font-bold text-gray-500 hover:text-indigo-600 transition-colors flex items-center gap-2"
          >
            GUIDE
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-10 space-y-10">
        <section className="bg-white p-8 rounded-[2rem] shadow-xl shadow-gray-200/50 border border-gray-100 relative overflow-hidden">
          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-6 space-y-2">
              <label className="text-xs font-black text-gray-400 uppercase tracking-wider ml-1">App Store Context</label>
              <input 
                type="text" 
                value={appLink}
                onChange={(e) => setAppLink(e.target.value)}
                className="w-full px-5 py-4 bg-gray-50 border-2 border-gray-100 rounded-2xl focus:border-indigo-500 focus:bg-white outline-none transition-all font-medium text-gray-700"
                placeholder="Enter App Store URL..."
              />
            </div>
            <div className="lg:col-span-3 space-y-2">
              <label className="text-xs font-black text-gray-400 uppercase tracking-wider ml-1">Historical Range</label>
              <input 
                type="date" 
                value={targetDate}
                onChange={(e) => setTargetDate(e.target.value)}
                className="w-full px-5 py-4 bg-gray-50 border-2 border-gray-100 rounded-2xl focus:border-indigo-500 focus:bg-white outline-none transition-all font-medium text-gray-700"
              />
            </div>
            <div className="lg:col-span-3">
              <button 
                onClick={generateReport}
                disabled={status === AppStatus.ANALYZING}
                className="w-full py-4 px-8 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 text-white rounded-2xl font-black uppercase tracking-widest text-xs shadow-xl shadow-indigo-200 transition-all active:scale-95 flex items-center justify-center gap-3"
              >
                {status === AppStatus.ANALYZING ? (
                  <>
                    <svg className="animate-spin h-4 w-4 text-white" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                    Processing...
                  </>
                ) : 'Compute Analytics'}
              </button>
            </div>
          </div>
          
          {error && (
            <div className="mt-6 p-4 bg-red-50 text-red-700 border border-red-100 rounded-2xl text-xs font-bold flex items-center gap-3">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
              {error}
            </div>
          )}
        </section>

        {status === AppStatus.COMPLETED && report && (
          <TrendReport report={report} />
        )}

        {status === AppStatus.IDLE && (
          <div className="py-24 flex flex-col items-center justify-center text-center space-y-6">
            <div className="w-20 h-20 bg-indigo-50 rounded-3xl flex items-center justify-center text-indigo-500 animate-pulse">
              <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z"></path></svg>
            </div>
            <div className="space-y-2">
              <h2 className="text-3xl font-black text-gray-900 tracking-tight">Zero-Config Intelligence</h2>
              <p className="text-gray-400 max-w-md mx-auto font-medium">
                Instant statistical insights using a high-performance local heuristic engine. No API key required.
              </p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
