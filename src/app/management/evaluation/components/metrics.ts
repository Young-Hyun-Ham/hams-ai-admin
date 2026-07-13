import { COLORS } from '@/lib/theme';
export type ScoreLevel = 'high' | 'medium' | 'low';

export interface MetricDefinition {
  key: string;
  label: string;
  invert?: boolean;
}

export function getScoreLevel(value: number, invert = false) {
  if (invert) {
    return value < 0.3 ? 'high' : value < 0.7 ? 'medium' : 'low';
  }
  return value > 0.8 ? 'high' : value > 0.5 ? 'medium' : 'low';
}

export const METRIC_DEFINITIONS: MetricDefinition[] = [
  { key: 'CRL', label: 'Cxt. Recall' },
  { key: 'CPR', label: 'Cxt. Precision' },
  { key: 'FTH', label: 'Faithfulness' },
  { key: 'ARL', label: 'Ans. Relevancy' },
  { key: 'HLU', label: 'Halluc. Risk', invert: true },
];

export const SCORE_COLORS: Record<ScoreLevel, { bg: string; text: string }> = {
  high: { bg: COLORS.common.white, text: COLORS.success.main }, // Green
  medium: { bg: COLORS.common.white, text: COLORS.warning.light }, // Yellow
  low: { bg: COLORS.common.white, text: COLORS.error.main }, // Red
};
