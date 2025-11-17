import type { EmotionAnalysis } from "@/lib/emotion";

export type TranslationRecord = {
  id: string;
  timestamp: number;
  sourceLanguage: string;
  targetLanguage: string;
  originalText: string;
  translatedText: string;
  emotion: EmotionAnalysis;
};
