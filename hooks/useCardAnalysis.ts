import { useState } from 'react';
import { apiPost } from '../lib/api';
import { useLanguage } from '../lib/language-context';
import { WordAnalysis } from '../lib/types';

interface AnalyzeParams {
  targetToken: string;
  sentence: string;
  contextAbove?: string;
  contextBelow?: string;
}

function normalizeAnalysis(raw: unknown): WordAnalysis {
  const data = (raw ?? {}) as Record<string, unknown>;
  const nested = (data.analysis as Record<string, unknown>) || data;
  return {
    root: (nested.root as string) || undefined,
    lemma: (nested.lemma as string) || undefined,
    pronunciation:
      (nested.pronunciation as string) || (nested.transliteration as string) || undefined,
    pattern: (nested.pattern as string) || undefined,
    meaning: (nested.meaning as string) || (nested.translation as string) || undefined,
    grammar: (nested.grammar as string) || (nested.pos as string) || undefined,
    context: (nested.context as string) || (nested.explanation as string) || undefined,
    translation: (nested.translation as string) || undefined,
  };
}

export function useCardAnalysis() {
  const { targetLanguage } = useLanguage();
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<WordAnalysis | null>(null);
  const [error, setError] = useState<string | null>(null);

  const analyze = async (params: AnalyzeParams) => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiPost('/api/cards/analyze', {
        ...params,
        targetLanguage,
      });
      const parsed = normalizeAnalysis(data);
      setResult(parsed);
      return parsed;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Analysis failed';
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setResult(null);
    setError(null);
  };

  return { analyze, loading, result, error, reset };
}
