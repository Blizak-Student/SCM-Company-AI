export type Page = 'home' | 'analysis' | 'about' | 'contact' | 'login' | 'signup';

export interface Visualization {
  title: string;
  description: string;
  echartOption: Record<string, any>;
}

export interface AnalysisResult {
  summary: string;
  visualizations: Visualization[];
}
