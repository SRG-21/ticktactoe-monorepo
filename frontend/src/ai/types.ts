export interface MinimaxResult {
  score: number;
  move: number;
  depth: number;
  evaluations: number;
}

export interface AIConfig {
  difficulty: 'easy' | 'medium' | 'hard';
  maxDepth?: number;
  useAlphaBeta?: boolean;
  useMemoization?: boolean;
}

export interface MoveExplanation {
  move: number;
  reason: string;
  score: number;
  alternativeMoves?: Array<{
    move: number;
    score: number;
    reason: string;
  }>;
}
