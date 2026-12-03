export interface Game {
  maskedWord: (string | null)[];
  wrongLetters: string[];
  remainingLives: number;
  maxLives: number;
  status: GameStatus;
}

export type GameStatus = "PLAYING" | "WON" | "LOST";
