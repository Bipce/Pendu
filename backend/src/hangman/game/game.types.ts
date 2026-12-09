import { RoomErrorCode } from "../rooms/rooms.types";

export interface Game {
  word: string;
  guessedLetters: string[];
  maxLives: number;
}

export interface PublicGame {
  maskedWord: (string | null)[];
  wrongLetters: string[];
  remainingLives: number;
  maxLives: number;
  status: GameStatus;
}

export type GameStatus = "PLAYING" | "WON" | "LOST";

export type GameError = "GAME_FINISHED" | "LETTER_ALREADY_GUESSED" | "INVALID_LETTER";

export type GameResponse = { isOk: true } | { isOk: false; error: GameError };

export type GameAckResponse = { isOk: true } | { isOk: false; error: RoomErrorCode | GameError };
