import React, { useState, useEffect } from 'react';
import { Play, RotateCcw, Newspaper, TrendingUp, AlertTriangle, RefreshCw } from 'lucide-react';
import { getTrendingScenarios } from '../services/geminiService';

interface InputSectionProps {
  onSimulate: (scenario: string) => void;
  isLoading: boolean;
}

const InputSection: React.FC<InputSectionProps> = ({ onSimulate, isLoading }) => {
  const [input, setInput] = useState('');
  const [scenarios, setScenarios] = useState<string[]>([]);
  const [loadingScenarios, setLoadingScenarios] = useState(true);

  useEffect(() => {
    fetchScenarios();
  }, []);

  const fetchScenarios = async () => {
    setLoadingScenarios(true);
    const data = await getTrendingScenarios();
    setScenarios(data);
    setLoadingScenarios(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim()) {
      onSimulate(input);
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6">
      <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 backdrop-blur-sm shadow-xl">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-indigo-500/10 rounded-lg">
            <Newspaper className="w-6 h-6 text-indigo-400" />
          </div>
          <h2 className="text-xl font-semibold text-white">Define Economic Scenario</h2>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="scenario" className="block text-sm font-medium text-slate-400 mb-2">
              Paste a news headline, article excerpt, or a "What if" scenario
            </label>
            <textarea
              id="scenario"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="E.g., The RBI decides to hike repo rates by 50 basis points unexpectedly..."
              className="w-full h-32 bg-slate-950 border border-slate-700 rounded-xl p-4 text-slate-200 placeholder-slate-600 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all resize-none"
              disabled={isLoading}
            />
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-between items-center pt-2">
            <div className="text-xs text-slate-500 flex items-center gap-2">
               <AlertTriangle className="w-4 h-4 text-amber-500" />
               AI-generated simulation. Not financial advice.
            </div>
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              className={`flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-white transition-all shadow-lg shadow-indigo-500/20
                ${isLoading || !input.trim() 
                  ? 'bg-slate-700 cursor-not-allowed opacity-50' 
                  : 'bg-indigo-600 hover:bg-indigo-500 hover:scale-[1.02] active:scale-[0.98]'
                }`}
            >
              {isLoading ? (
                <>
                  <RotateCcw className="w-5 h-5 animate-spin" />
                  Simulating Complex Interplay...
                </>
              ) : (
                <>
                  <Play className="w-5 h-5 fill-current" />
                  Run Simulation
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Suggested Scenarios */}
      <div>
        <div className="flex items-center justify-between mb-3 px-1">
          <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-2">
             <TrendingUp className="w-4 h-4" />
             Trending Headlines
          </h3>
          <button 
            onClick={fetchScenarios} 
            disabled={loadingScenarios}
            className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-500 hover:text-indigo-400 transition-colors"
            title="Refresh Headlines"
          >
            <RefreshCw className={`w-4 h-4 ${loadingScenarios ? 'animate-spin' : ''}`} />
          </button>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {loadingScenarios ? (
             [1, 2, 3, 4].map(i => (
               <div key={i} className="h-20 rounded-xl bg-slate-900/50 border border-slate-800 animate-pulse" />
             ))
          ) : (
            scenarios.map((scenario, idx) => (
              <button
                key={idx}
                onClick={() => setInput(scenario)}
                disabled={isLoading}
                className="text-left p-4 rounded-xl bg-slate-900/40 border border-slate-700/50 hover:bg-slate-800 hover:border-indigo-500/30 transition-all group"
              >
                <p className="text-sm text-slate-300 group-hover:text-white line-clamp-2 leading-relaxed">
                  {scenario}
                </p>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default InputSection;
