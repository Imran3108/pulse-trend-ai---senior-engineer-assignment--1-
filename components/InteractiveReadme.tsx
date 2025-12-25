
import React, { useState } from 'react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

const InteractiveReadme: React.FC<Props> = ({ isOpen, onClose }) => {
  const [activeStep, setActiveStep] = useState(0);

  const steps = [
    {
      title: "Data Ingestion",
      icon: "📥",
      description: "The system simulates scraping Play Store reviews for the specified app link.",
      detail: "In a production environment, this triggers a Puppeteer or Playwright task to fetch raw HTML and extract review text, ratings, and timestamps."
    },
    {
      title: "Agentic Extraction",
      icon: "🧠",
      description: "Gemini 3 Flash processes the batch as a 'Product Analyst'.",
      detail: "Prompt: 'Extract primary issues and deduplicate them into canonical topics.' The agent ensures that 'rider was late' and 'slow delivery' map to the same ID."
    },
    {
      title: "Sentiment Scoring",
      icon: "📊",
      description: "Every identified topic is assigned a sentiment weight.",
      detail: "The AI looks for emotional cues in the snippets to categorize feedback as Positive, Negative, or Neutral, helping prioritize urgent bugs over minor requests."
    },
    {
      title: "Trend Visualization",
      icon: "📈",
      description: "The results are mapped onto a T to T-30 timeline.",
      detail: "Using Recharts and a custom scrollable data grid, we visualize the 'Pulse' of the app, highlighting spikes in specific issues after a version update."
    }
  ];

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-end">
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={onClose} />
      
      <div className="relative w-full max-w-xl bg-white h-full shadow-2xl flex flex-col animate-slide-in-right">
        <div className="p-8 border-b border-gray-100 flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-black text-gray-900">Interactive Guide</h2>
            <p className="text-sm text-gray-500">How Pulse Trend AI works</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
            <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-8 space-y-10">
          {/* Progress Path */}
          <div className="space-y-6">
            {steps.map((step, idx) => (
              <div 
                key={idx}
                onClick={() => setActiveStep(idx)}
                className={`p-6 rounded-2xl border-2 transition-all cursor-pointer ${
                  activeStep === idx 
                  ? 'border-blue-600 bg-blue-50/50 shadow-md' 
                  : 'border-gray-100 bg-white hover:border-gray-200'
                }`}
              >
                <div className="flex items-center gap-4">
                  <span className="text-2xl">{step.icon}</span>
                  <div>
                    <h3 className={`font-bold ${activeStep === idx ? 'text-blue-700' : 'text-gray-900'}`}>{step.title}</h3>
                    <p className="text-sm text-gray-500 leading-relaxed">{step.description}</p>
                  </div>
                </div>
                {activeStep === idx && (
                  <div className="mt-4 pt-4 border-t border-blue-100 animate-fade-in">
                    <p className="text-xs font-medium text-blue-600/80 leading-relaxed bg-white p-3 rounded-xl border border-blue-50">
                      <strong>Logic:</strong> {step.detail}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="bg-slate-900 rounded-3xl p-8 text-white space-y-4">
            <h4 className="font-bold text-blue-400 text-xs uppercase tracking-widest">Tech Stack Deep Dive</h4>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <p className="text-xs font-bold">LLM Engine</p>
                <p className="text-sm text-slate-400">Gemini 3 Flash</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs font-bold">UI Framework</p>
                <p className="text-sm text-slate-400">React 19 + Tailwind</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs font-bold">Charts</p>
                <p className="text-sm text-slate-400">Recharts D3</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs font-bold">Type Safety</p>
                <p className="text-sm text-slate-400">Strict TypeScript</p>
              </div>
            </div>
          </div>
        </div>

        <div className="p-8 border-t border-gray-100 bg-gray-50">
          <button 
            onClick={onClose}
            className="w-full py-4 bg-gray-900 text-white rounded-2xl font-bold hover:bg-black transition-all"
          >
            Got it, let's explore
          </button>
        </div>
      </div>
    </div>
  );
};

export default InteractiveReadme;
