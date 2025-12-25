
export interface Review {
  id: string;
  text: string;
  date: string; // ISO format
  rating: number;
}

export interface TopicFrequency {
  topic: string;
  counts: Record<string, number>; // Date -> Frequency
  sentiment: 'positive' | 'negative' | 'neutral';
  samples: string[]; // Representative review snippets
}

export interface AnalysisReport {
  targetDate: string;
  trends: TopicFrequency[];
  taxonomy: string[]; // Current canonical topics
}

export interface BatchAnalysisResult {
  topics: Array<{
    name: string;
    description: string;
    count: number;
    sentiment: 'positive' | 'negative' | 'neutral';
    samples: string[];
  }>;
}

export enum AppStatus {
  IDLE = 'IDLE',
  SCRAPING = 'SCRAPING',
  ANALYZING = 'ANALYZING',
  COMPLETED = 'COMPLETED',
  ERROR = 'ERROR'
}
