import React, { useState } from 'react';
import { 
  LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import { 
  TrendingUp, TrendingDown, DollarSign, Activity, PieChart, ExternalLink, SlidersHorizontal, Share2, Check, RefreshCw
} from 'lucide-react';
import { SimulationResponse, AdjustableVariable } from '../types';

interface DashboardProps {
  data: SimulationResponse;
  onUpdateVariables: (variables: Record<string, number>) => void;
  isUpdating: boolean;
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-slate-900 border border-slate-700 p-4 rounded-lg shadow-xl">
        <p className="font-bold text-slate-200 mb-2">{label}</p>
        {payload.map((entry: any, index: number) => (
          <div key={index} className="flex items-center gap-2 text-sm mb-1">
            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
            <span className="text-slate-400">{entry.name}:</span>
            <span className="text-slate-100 font-mono font-medium">
              {typeof entry.value === 'number' ? entry.value.toLocaleString() : entry.value}
              {entry.unit || ''}
            </span>
          </div>
        ))}
        {payload[0].payload.narrative && (
          <div className="mt-3 pt-3 border-t border-slate-700 max-w-[200px]">
            <p className="text-xs text-slate-400 italic leading-relaxed">
              "{payload[0].payload.narrative}"
            </p>
          </div>
        )}
      </div>
    );
  }
  return null;
};

const MetricCard: React.FC<{ 
  title: string; 
  value: string; 
  trend: number; 
  icon: React.ReactNode; 
  color: string 
}> = ({ title, value, trend, icon, color }) => (
  <div className="bg-slate-900/50 border border-slate-800 p-5 rounded-xl backdrop-blur-sm">
    <div className="flex justify-between items-start mb-4">
      <div className={`p-2 rounded-lg ${color} bg-opacity-10`}>
        {React.cloneElement(icon as React.ReactElement, { className: `w-5 h-5 ${color.replace('bg-', 'text-')}` })}
      </div>
      <div className={`flex items-center gap-1 text-sm font-medium ${trend >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
        {trend >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
        {Math.abs(trend)}% (6m)
      </div>
    </div>
    <div className="text-slate-400 text-sm font-medium">{title}</div>
    <div className="text-2xl font-bold text-slate-100 mt-1">{value}</div>
  </div>
);

const VariableControl: React.FC<{ 
  variable: AdjustableVariable; 
  value: number; 
  onChange: (val: number) => void;
}> = ({ variable, value, onChange }) => (
  <div className="bg-slate-950/50 p-4 rounded-lg border border-slate-800/50">
    <div className="flex justify-between items-center mb-2">
      <label className="text-sm font-medium text-slate-200">{variable.name}</label>
      <span className="text-xs font-mono text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded">
        {value} {variable.unit}
      </span>
    </div>
    <input
      type="range"
      min={variable.min}
      max={variable.max}
      step={variable.step}
      value={value}
      onChange={(e) => onChange(parseFloat(e.target.value))}
      className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500 hover:accent-indigo-400"
    />
    <div className="flex justify-between mt-1 text-[10px] text-slate-600">
      <span>{variable.min} {variable.unit}</span>
      <span>{variable.max} {variable.unit}</span>
    </div>
    <p className="mt-2 text-xs text-slate-500 leading-tight">{variable.description}</p>
  </div>
);

const Dashboard: React.FC<DashboardProps> = ({ data, onUpdateVariables, isUpdating }) => {
  const [localVariables, setLocalVariables] = useState<Record<string, number>>(
    data.adjustableVariables.reduce((acc, v) => ({ ...acc, [v.name]: v.value }), {})
  );
  const [copied, setCopied] = useState(false);

  // Sync state if data changes entirely (new simulation)
  React.useEffect(() => {
    setLocalVariables(data.adjustableVariables.reduce((acc, v) => ({ ...acc, [v.name]: v.value }), {}));
  }, [data.scenarioTitle]);

  const handleVariableChange = (name: string, value: number) => {
    setLocalVariables(prev => ({ ...prev, [name]: value }));
  };

  const handleApplyChanges = () => {
    onUpdateVariables(localVariables);
  };

  const handleShare = () => {
    const summary = `
Economic Projection: ${data.scenarioTitle}

Summary: ${data.executiveSummary}

Key Projections (6 Months):
- GDP Growth: ${data.monthlyData[5].gdpGrowthRate}%
- Inflation: ${data.monthlyData[5].inflationRate}%
- USD/INR: ${data.monthlyData[5].usdInr}
- Sensex: ${data.monthlyData[5].sensex}

Simulated via IndiEcon Sim
`.trim();
    navigator.clipboard.writeText(summary);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const initialData = data.monthlyData[0];
  const finalData = data.monthlyData[data.monthlyData.length - 1];

  const calculateGrowth = (start: number, end: number) => {
    return parseFloat(((end - start) / start * 100).toFixed(2));
  };

  return (
    <div className="w-full max-w-7xl mx-auto space-y-8 animate-fade-in pb-20">
      
      {/* Header Summary */}
      <div className="bg-indigo-950/30 border border-indigo-900/50 rounded-2xl p-6 md:p-8 relative overflow-hidden">
        {isUpdating && (
          <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm z-10 flex items-center justify-center">
             <div className="flex items-center gap-3 bg-slate-900 px-6 py-4 rounded-xl border border-indigo-500/30 shadow-2xl">
                <RefreshCw className="w-5 h-5 animate-spin text-indigo-400" />
                <span className="text-indigo-200 font-medium">Recalculating Projection...</span>
             </div>
          </div>
        )}
        
        <div className="flex flex-col xl:flex-row justify-between gap-8">
          <div className="flex-1 space-y-4">
            <div className="flex justify-between items-start">
              <h1 className="text-3xl font-bold text-white leading-tight">
                {data.scenarioTitle}
              </h1>
              <button 
                onClick={handleShare}
                className="flex items-center gap-2 px-3 py-1.5 bg-indigo-600/20 hover:bg-indigo-600/40 text-indigo-200 rounded-lg text-sm transition-colors border border-indigo-500/30"
              >
                {copied ? <Check className="w-4 h-4" /> : <Share2 className="w-4 h-4" />}
                {copied ? "Copied!" : "Share Result"}
              </button>
            </div>
            <p className="text-slate-300 leading-relaxed text-lg">
              {data.executiveSummary}
            </p>
            {data.groundingUrls && data.groundingUrls.length > 0 && (
              <div className="flex flex-wrap gap-3 pt-2">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider py-1">Sources:</span>
                {data.groundingUrls.map((url, i) => (
                  <a key={i} href={url} target="_blank" rel="noopener noreferrer" 
                     className="flex items-center gap-1 text-xs text-indigo-400 hover:text-indigo-300 hover:underline bg-indigo-950/50 px-2 py-1 rounded">
                    <ExternalLink className="w-3 h-3" />
                    Source {i + 1}
                  </a>
                ))}
              </div>
            )}
          </div>
          
          {/* Key Drivers & Variables Sidebar */}
          <div className="xl:w-[400px] flex-shrink-0 flex flex-col gap-6">
            
            {/* Dynamic Variables Control */}
            <div className="bg-slate-900/80 rounded-xl p-5 border border-slate-700 shadow-lg">
               <div className="flex items-center gap-2 mb-4 text-indigo-300">
                  <SlidersHorizontal className="w-4 h-4" />
                  <h3 className="text-sm font-bold uppercase tracking-wider">Simulation Controls</h3>
               </div>
               <div className="space-y-4">
                  {data.adjustableVariables.map((variable) => (
                    <VariableControl 
                      key={variable.key}
                      variable={variable}
                      value={localVariables[variable.name] ?? variable.value}
                      onChange={(val) => handleVariableChange(variable.name, val)}
                    />
                  ))}
               </div>
               <button
                 onClick={handleApplyChanges}
                 disabled={isUpdating}
                 className="w-full mt-4 bg-indigo-600 hover:bg-indigo-500 text-white font-medium py-2 rounded-lg transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center gap-2"
               >
                 {isUpdating ? <RefreshCw className="w-4 h-4 animate-spin" /> : null}
                 Update Projection
               </button>
            </div>

            {/* Static Factors */}
            <div className="bg-slate-950/50 rounded-xl p-5 border border-slate-800">
               <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-3">Key Drivers</h3>
               <div className="space-y-3">
                  {data.keyFactors.map((factor, idx) => (
                    <div key={idx} className="flex items-start gap-3">
                      <div className={`mt-1 w-2 h-2 rounded-full flex-shrink-0 
                        ${factor.impact === 'Positive' ? 'bg-emerald-500' : 
                          factor.impact === 'Negative' ? 'bg-rose-500' : 'bg-amber-500'}`} 
                      />
                      <div>
                        <span className="text-slate-200 font-medium text-sm">{factor.name}</span>
                        <p className="text-xs text-slate-500 leading-snug">{factor.description}</p>
                      </div>
                    </div>
                  ))}
               </div>
            </div>
          </div>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard 
          title="Projected Sensex" 
          value={finalData.sensex.toLocaleString()} 
          trend={calculateGrowth(initialData.sensex, finalData.sensex)}
          icon={<TrendingUp />}
          color="bg-emerald-500"
        />
        <MetricCard 
          title="GDP Growth Rate" 
          value={`${finalData.gdpGrowthRate}%`} 
          trend={calculateGrowth(initialData.gdpGrowthRate, finalData.gdpGrowthRate)}
          icon={<Activity />}
          color="bg-blue-500"
        />
        <MetricCard 
          title="USD/INR Rate" 
          value={`₹${finalData.usdInr}`} 
          trend={calculateGrowth(initialData.usdInr, finalData.usdInr)}
          icon={<DollarSign />}
          color="bg-amber-500"
        />
        <MetricCard 
          title="Inflation (CPI)" 
          value={`${finalData.inflationRate}%`} 
          trend={calculateGrowth(initialData.inflationRate, finalData.inflationRate)}
          icon={<PieChart />}
          color="bg-purple-500"
        />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Growth vs Inflation */}
        <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 backdrop-blur-sm">
          <h3 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
            <Activity className="w-5 h-5 text-blue-400" />
            Growth vs Inflation Dynamics
          </h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.monthlyData} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="month" stroke="#64748b" fontSize={12} tickLine={false} />
                <YAxis yAxisId="left" stroke="#64748b" fontSize={12} tickLine={false} unit="%" />
                <YAxis yAxisId="right" orientation="right" stroke="#64748b" fontSize={12} tickLine={false} unit="%" />
                <Tooltip content={<CustomTooltip />} />
                <Legend />
                <Line 
                  yAxisId="left" 
                  type="monotone" 
                  dataKey="gdpGrowthRate" 
                  name="GDP Growth" 
                  stroke="#3b82f6" 
                  strokeWidth={3} 
                  dot={{ fill: '#3b82f6', r: 4 }}
                  activeDot={{ r: 6 }} 
                />
                <Line 
                  yAxisId="right" 
                  type="monotone" 
                  dataKey="inflationRate" 
                  name="Inflation" 
                  stroke="#ef4444" 
                  strokeWidth={2} 
                  strokeDasharray="5 5"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Market & Currency */}
        <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 backdrop-blur-sm">
          <h3 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-emerald-400" />
            Market & Currency Correlation
          </h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.monthlyData} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
                <defs>
                  <linearGradient id="colorSensex" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="month" stroke="#64748b" fontSize={12} tickLine={false} />
                <YAxis yAxisId="left" stroke="#64748b" fontSize={12} tickLine={false} domain={['auto', 'auto']} />
                <YAxis yAxisId="right" orientation="right" stroke="#64748b" fontSize={12} tickLine={false} domain={['auto', 'auto']} unit="₹" />
                <Tooltip content={<CustomTooltip />} />
                <Legend />
                <Area 
                  yAxisId="left" 
                  type="monotone" 
                  dataKey="sensex" 
                  name="Sensex" 
                  stroke="#10b981" 
                  fillOpacity={1} 
                  fill="url(#colorSensex)" 
                />
                <Line 
                  yAxisId="right" 
                  type="step" 
                  dataKey="usdInr" 
                  name="USD/INR" 
                  stroke="#f59e0b" 
                  strokeWidth={2} 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* Month by Month Breakdown */}
      <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 backdrop-blur-sm">
         <h3 className="text-lg font-semibold text-white mb-6">Timeline Analysis</h3>
         <div className="relative border-l border-slate-700 ml-3 space-y-8">
            {data.monthlyData.map((month, idx) => (
              <div key={idx} className="relative pl-8">
                <span className="absolute -left-1.5 top-1.5 h-3 w-3 rounded-full bg-indigo-500 ring-4 ring-slate-900" />
                <div className="flex flex-col sm:flex-row sm:items-baseline gap-2 mb-1">
                  <span className="text-lg font-bold text-white">{month.month}</span>
                  <div className="flex gap-3 text-xs font-mono text-slate-400">
                     <span>GDP: <span className="text-blue-400">{month.gdpGrowthRate}%</span></span>
                     <span>INF: <span className="text-rose-400">{month.inflationRate}%</span></span>
                  </div>
                </div>
                <p className="text-slate-300 text-sm leading-relaxed bg-slate-800/30 p-3 rounded-lg border border-slate-700/50">
                  {month.narrative}
                </p>
              </div>
            ))}
         </div>
      </div>
    </div>
  );
};

export default Dashboard;
