declare module "sentiment" {
  type AnalysisResult = {
    score: number;
    comparative: number;
    words: string[];
  };

  class Sentiment {
    analyze(input: string): AnalysisResult;
  }

  export = Sentiment;
}
