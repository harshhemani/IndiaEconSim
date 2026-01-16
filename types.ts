export interface MonthlyData {
  month: string;
  gdpGrowthRate: number; // Percentage
  inflationRate: number; // Percentage
  usdInr: number; // Exchange rate
  sensex: number; // Index value
  unemploymentRate: number; // Percentage
  narrative: string; // Brief explanation of this month's changes
}

export interface Factor {
  name: string;
  impact: 'Positive' | 'Negative' | 'Neutral' | 'Mixed';
  description: string;
}

export interface AdjustableVariable {
  key: string;
  name: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit: string;
  description: string;
}

export interface SimulationResponse {
  scenarioTitle: string;
  executiveSummary: string;
  monthlyData: MonthlyData[];
  keyFactors: Factor[];
  adjustableVariables: AdjustableVariable[];
  groundingUrls?: string[]; // URLs from Google Search grounding
}

export interface SimulationState {
  isLoading: boolean;
  data: SimulationResponse | null;
  error: string | null;
}
