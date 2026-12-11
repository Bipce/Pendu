import type { RoomErrorCode } from "./types/room.types.ts";
import type { GameError } from "./types/game.types.ts";

export const ERROR_MESSAGES: Record<RoomErrorCode | GameError, string> = {
  ROOM_NOT_FOUND: "Cette partie n'existe pas.",
  NOT_HOST: "Action autorisée à l'hôte uniquement.",
  GAME_ALREADY_STARTED: "Partie déjà commencée.",
  GAME_NOT_STARTED: "La partie n'a pas encore commencé.",
  LETTER_ALREADY_GUESSED: "Lettre déjà proposée.",
  WORD_ALREADY_GUESSED: "Mot déjà proposé.",
  GAME_FINISHED: "Partie terminée.",
  INVALID_LETTER: "Veuillez saisir une lettre valide.",
  INVALID_WORD: "Veuillez saisir un mot valide.",
};
