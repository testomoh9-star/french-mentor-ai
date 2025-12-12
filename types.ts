export interface Mistake {
  original: string;
  correction: string;
  rule: string;
}

export interface CorrectionResponse {
  correctedFrench: string;
  englishTranslation: string;
  explanation: string;
  mistakes: Mistake[];
  originalInput: string;
  isPerfect: boolean;
}

export interface HistoryItem extends CorrectionResponse {
  id: string;
  timestamp: number;
}
