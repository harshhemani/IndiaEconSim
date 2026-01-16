import React, { useState } from 'react';
import { BarChart3, LineChart, ShieldCheck } from 'lucide-react';
import InputSection from './components/InputSection';
import Dashboard from './components/Dashboard';
import Modal from './components/Modal';
import { runSimulation } from './services/geminiService';
import { SimulationResponse } from './types';

const App: React.FC = () => {
  const [simulationData, setSimulationData] = useState<SimulationResponse | null>(null);
  const [currentScenario, setCurrentScenario] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeModal, setActiveModal] = useState<'methodology' | 'about' | null>(null);

  const handleSimulate = async (scenario: string) => {
    setIsLoading(true);
    setError(null);
    setSimulationData(null);
    setCurrentScenario(scenario);
    
    try {
      const result = await runSimulation(scenario);
      setSimulationData(result);
    } catch (err: any) {
      setError(err.message || "Something went wrong during the simulation.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateVariables = async (variables: Record<string, number>) => {
    if (!currentScenario) return;
    
    setIsUpdating(true);
    try {
      // Pass the original scenario AND the variable overrides
      const result = await runSimulation(currentScenario, variables);
      setSimulationData(result);
    } catch (err: any) {
      setError(err.message || "Failed to update simulation.");
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900 via-slate-950 to-black text-slate-200 font-sans">
      {/* Navigation */}
      <nav className="sticky top-0 z-40 w-full border-b border-slate-800 bg-slate-950/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2 cursor-pointer" onClick={() => setSimulationData(null)}>
              <div className="bg-indigo-600 p-1.5 rounded-lg">
                <BarChart3 className="w-6 h-6 text-white" />
              </div>
              <span className="font-bold text-xl tracking-tight text-white">
                Indi<span className="text-indigo-400">Econ</span> Sim
              </span>
            </div>
            <div className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-400">
              <button 
                onClick={() => setActiveModal('methodology')}
                className="hover:text-white transition-colors"
              >
                Methodology
              </button>
              <button 
                onClick={() => setActiveModal('about')}
                className="hover:text-white transition-colors"
              >
                About AI
              </button>
              <div className="flex items-center gap-1 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 rounded-full text-xs text-white transition-colors cursor-default">
                <ShieldCheck className="w-3 h-3" />
                v1.1.0
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        
        {!simulationData && !isLoading && (
          <div className="text-center mb-12 space-y-4 animate-fade-in">
            <h1 className="text-4xl md:text-5xl font-extrabold text-white tracking-tight">
              Predict India's Economic <span className="text-indigo-500">Future</span>
            </h1>
            <p className="text-lg text-slate-400 max-w-2xl mx-auto">
              Simulate complex economic scenarios driven by AI. Analyze the interplay of GDP, Inflation, Forex, and Market trends.
            </p>
          </div>
        )}

        {!simulationData && (
          <InputSection onSimulate={handleSimulate} isLoading={isLoading} />
        )}

        {isLoading && (
          <div className="flex flex-col items-center justify-center py-20 space-y-6">
            <div className="relative w-24 h-24">
              <div className="absolute inset-0 border-4 border-indigo-500/30 rounded-full animate-pulse"></div>
              <div className="absolute inset-0 border-t-4 border-indigo-500 rounded-full animate-spin"></div>
              <LineChart className="absolute inset-0 m-auto w-8 h-8 text-indigo-400" />
            </div>
            <div className="text-center space-y-2">
              <h3 className="text-xl font-medium text-white">Analyzing Market Dynamics...</h3>
              <p className="text-slate-500 text-sm">Processing news sources • Identifying variables • Projecting trends</p>
            </div>
          </div>
        )}

        {error && (
          <div className="max-w-2xl mx-auto bg-rose-500/10 border border-rose-500/50 rounded-xl p-4 flex items-center gap-3 text-rose-200 mt-8">
            <ShieldCheck className="w-5 h-5 flex-shrink-0" />
            <p>{error}</p>
            <button 
              onClick={() => setError(null)}
              className="ml-auto text-sm underline hover:text-white"
            >
              Dismiss
            </button>
          </div>
        )}

        {simulationData && !isLoading && (
          <div className="space-y-6">
             <button 
               onClick={() => {
                 setSimulationData(null);
                 setCurrentScenario("");
               }}
               className="flex items-center gap-2 text-sm text-slate-400 hover:text-indigo-400 transition-colors mb-4"
             >
               ← Start New Simulation
             </button>
             <Dashboard 
               data={simulationData} 
               onUpdateVariables={handleUpdateVariables}
               isUpdating={isUpdating}
             />
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800 bg-slate-950 py-8 mt-auto">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-slate-500 text-sm">
            Powered by Google Gemini 3.0 Flash. Data is simulated and for educational purposes only.
          </p>
          <div className="mt-2 text-xs text-slate-600">
             &copy; {new Date().getFullYear()} IndiEcon Sim. All rights reserved.
          </div>
        </div>
      </footer>

      {/* Modals */}
      <Modal 
        isOpen={activeModal === 'methodology'} 
        onClose={() => setActiveModal(null)}
        title="Simulation Methodology"
      >
        <p>
          IndiEcon Sim uses a qualitative-to-quantitative approach driven by Large Language Models (LLMs) grounded in real-time data.
        </p>
        <h4 className="text-white font-semibold mt-4">1. Grounding Phase</h4>
        <p>
          When you enter a scenario, the system uses Google Search to fetch the latest economic indicators for India (Repo Rate, CPI Data, Brent Crude prices, etc.) to establish a "Baseline State".
        </p>
        <h4 className="text-white font-semibold mt-4">2. Reasoning Phase</h4>
        <p>
          The AI applies economic frameworks (e.g., The Phillips Curve, Interest Rate Parity, Demand-Pull Inflation theory) to reason how the specific event impacts the baseline.
        </p>
        <h4 className="text-white font-semibold mt-4">3. Projection Phase</h4>
        <p>
          The system projects these impacts over a 6-month horizon, adjusting for typical lags (e.g., rate hikes taking 2-3 quarters to impact inflation fully).
        </p>
      </Modal>

      <Modal 
        isOpen={activeModal === 'about'} 
        onClose={() => setActiveModal(null)}
        title="About the AI"
      >
        <p>
          This application is powered by <strong>Google Gemini 3.0 Flash</strong>.
        </p>
        <p className="mt-2">
          Unlike traditional econometric models (like ARIMA or VAR) that rely purely on historical numerical correlations, this AI approach can understand <em>unstructured narrative risks</em>—like geopolitical tensions or sudden policy shifts—and translate them into numerical forecasts.
        </p>
        <div className="bg-amber-500/10 border border-amber-500/20 p-4 rounded-lg mt-6">
          <p className="text-amber-200 text-sm">
            <strong>Disclaimer:</strong> This is a simulation tool for educational and exploratory purposes. It does not constitute financial advice. AI models can hallucinate or misinterpret complex economic causality.
          </p>
        </div>
      </Modal>

    </div>
  );
};

export default App;
