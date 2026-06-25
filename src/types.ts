export interface AgentLog {
  agent: string;
  status: 'running' | 'completed' | 'failed';
  message: string;
  timestamp: string;
  toolCall?: string;
}

export interface TimelineMilestone {
  date: string;
  title: string;
  desc: string;
}

export interface NewsSnippet {
  title: string;
  source: string;
  snippet: string;
}

export interface FactMetric {
  label: string;
  value: string;
}

export interface JargonTerm {
  term: string;
  explanation: string;
}

export interface SpacePortfolio {
  query: string;
  topic: string;
  overview: string;
  eli12: string;
  technical: string;
  importance: string;
  helpsBharat: string;
  futureScope: string;
  timeline: TimelineMilestone[];
  achievements: string[];
  news: NewsSnippet[];
  keyFacts: FactMetric[];
  jargonBuster: JargonTerm[];
  logs: AgentLog[];
}

export interface SearchHistoryItem {
  id: string;
  query: string;
  topic: string;
  timestamp: string;
}

export interface SavedMissionItem {
  id: string;
  title: string;
  category: string;
  summary: string;
  timestamp: string;
}
