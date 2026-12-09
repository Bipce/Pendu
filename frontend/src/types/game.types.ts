import type { RoomErrorCode } from "./room.types.ts";

export interface Game {
  maskedWord: (string | null)[];
  wrongLetters: string[];
  remainingLives: number;
  maxLives: number;
  status: GameStatus;
}

export type GameStatus = "PLAYING" | "WON" | "LOST";

export type GameError = "GAME_FINISHED" | "LETTER_ALREADY_GUESSED" | "INVALID_LETTER";

export type GameAckResponse = { isOk: true } | { isOk: false; error: RoomErrorCode | GameError };
