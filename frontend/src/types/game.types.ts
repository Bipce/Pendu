import type { RoomErrorCode } from "./room.types.ts";

export interface Game {
  maskedWord: (string | null)[];
  word: string | null;
  wrongLetters: string[];
  wrongWords: string[];
  remainingLives: number;
  maxLives: number;
  status: GameStatus;
}

export type GameStatus = "PLAYING" | "WON" | "LOST";

export type GameError =
  | "GAME_FINISHED"
  | "LETTER_ALREADY_GUESSED"
  | "WORD_ALREADY_GUESSED"
  | "INVALID_LETTER"
  | "INVALID_WORD";

export type GameAckResponse = { isOk: true } | { isOk: false; error: RoomErrorCode | GameError };
