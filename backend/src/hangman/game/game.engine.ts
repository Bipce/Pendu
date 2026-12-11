import { Game, GameResponse, GameStatus, PublicGame } from "./game.types";
import { Difficulty, RoomOptions } from "../rooms/rooms.types";
import { WORDS } from "./game.words";

export const getMaskedWord = ({ guessedLetters, word }: Game): (string | null)[] => {
  const splitWord = word.split("");
  return splitWord.map(letter => (guessedLetters.includes(letter) ? letter : null));
};

export const getWrongLetters = ({ guessedLetters, word }: Game): string[] => {
  return guessedLetters.filter(letter => !word.includes(letter));
};

export const getRemainingLives = (game: Game): number => {
  const wrongLettersLength = getWrongLetters(game).length;
  return game.maxLives - wrongLettersLength - game.wrongWords.length;
};

export const getStatus = (game: Game): GameStatus => {
  const remainingLives = getRemainingLives(game);
  if (remainingLives <= 0) return "LOST";

  const maskedWord = getMaskedWord(game);
  if (!maskedWord.includes(null)) return "WON";

  return "PLAYING";
};

export const guessLetter = (game: Game, letter: string): GameResponse => {
  const isString = typeof letter === "string";
  if (!isString) return { isOk: false, error: "INVALID_LETTER" };

  const normalizedLetter = letter.toLowerCase();
  const isOneLetter = /^[a-z]$/.test(normalizedLetter);
  if (!isOneLetter) return { isOk: false, error: "INVALID_LETTER" };

  const status = getStatus(game);
  if (status !== "PLAYING") return { isOk: false, error: "GAME_FINISHED" };
  if (game.guessedLetters.includes(normalizedLetter)) return { isOk: false, error: "LETTER_ALREADY_GUESSED" };

  game.guessedLetters.push(normalizedLetter);

  return { isOk: true };
};

export const guessWord = (game: Game, word: string): GameResponse => {
  const isString = typeof word === "string";
  if (!isString) return { isOk: false, error: "INVALID_WORD" };

  const normalizedWord = word.toLowerCase();
  const isWordValid = /^[a-z]+$/.test(normalizedWord) && normalizedWord.length === game.word.length;
  if (!isWordValid) return { isOk: false, error: "INVALID_WORD" };

  const status = getStatus(game);
  if (status !== "PLAYING") return { isOk: false, error: "GAME_FINISHED" };

  if (game.wrongWords.includes(normalizedWord)) return { isOk: false, error: "WORD_ALREADY_GUESSED" };
  if (game.word === normalizedWord) {
    for (const letter of normalizedWord) {
      if (!game.guessedLetters.includes(letter)) game.guessedLetters.push(letter);
    }
  } else {
    game.wrongWords.push(normalizedWord);
  }

  return { isOk: true };
};

export const getPublicGame = (game: Game): PublicGame => {
  const maskedWord = getMaskedWord(game);
  const wrongLetters = getWrongLetters(game);
  const wrongWords = game.wrongWords;
  const remainingLives = getRemainingLives(game);
  const status = getStatus(game);
  const word = status === "PLAYING" ? null : game.word;

  return {
    maskedWord,
    word,
    wrongLetters,
    wrongWords,
    remainingLives,
    maxLives: game.maxLives,
    status,
  };
};

export const getRandomWord = (difficulty: Difficulty): string => {
  const list = WORDS[difficulty];
  const index = Math.floor(Math.random() * list.length);

  return list[index];
};

export const createGame = ({ difficulty, lives }: RoomOptions): Game => {
  const word = getRandomWord(difficulty);
  const guessedLetters: string[] = [];
  const wrongWords: string[] = [];
  const maxLives = lives;

  return { word, guessedLetters, wrongWords, maxLives };
};
