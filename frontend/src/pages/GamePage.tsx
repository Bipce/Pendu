import { Navigate } from "react-router";
import { useShallow } from "zustand/react/shallow";
import { Heart } from "lucide-react";
import { useState, type SubmitEvent } from "react";
import { useHangmanStore } from "../store/hangmanStore.ts";
import { ERROR_MESSAGES } from "../constantes.ts";
import TertiaryTitle from "../components/ui/TertiaryTitle.tsx";

const GamePage = () => {
  const { room, game, guessLetter, guessWord } = useHangmanStore(
    useShallow(s => ({ room: s.room, game: s.game, guessLetter: s.guessLetter, guessWord: s.guessWord })),
  );
  const [playerGuess, setPlayerGuess] = useState("");
  const [errorMessage, setErrorMessage] = useState<string>();

  const handlePlayerGuess = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();

    const res =
      playerGuess.length === 1 ? await guessLetter({ letter: playerGuess }) : await guessWord({ word: playerGuess });

    setPlayerGuess("");

    if (res.isOk === false) {
      setErrorMessage(ERROR_MESSAGES[res.error]);
      return;
    }

    setErrorMessage("");
  };

  if (!room) return <Navigate to="/menu" replace />;
  if (room.status === "WAITING") return <Navigate to="/lobby" replace />;
  if (!game) return <p>Chargement...</p>;

  const { remainingLives, maxLives, maskedWord, wrongLetters, wrongWords, status, word } = game;

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-12 px-8 py-5">
      <div>
        <p className="sr-only">
          {remainingLives} vies restantes sur {maxLives}
        </p>
        <div className="flex gap-1" aria-hidden="true">
          {Array.from({ length: maxLives }).map((_, i) => (
            <Heart
              key={i}
              size={26}
              className={i < remainingLives ? "fill-danger text-danger" : "text-content-secondary"}
            />
          ))}
        </div>
      </div>

      <section aria-labelledby="word-title">
        <h2 id="word-title" className="sr-only">
          Mot à deviner
        </h2>
        <ul className="flex gap-3">
          {maskedWord.map((letter, i) => (
            <li
              key={i}
              className={`border-content-secondary flex size-12 items-end justify-center border-b-2 pb-1 text-3xl font-bold uppercase ${letter === null && word !== null ? "text-danger" : ""}`}
            >
              {letter ?? word?.[i]} {/* {letter !== null ? letter : word?.[i]} */}
            </li>
          ))}
        </ul>
      </section>

      <div className="flex gap-16">
        <section aria-labelledby="wrong-letters-title" className="min-w-40">
          <TertiaryTitle id="wrong-letters-title" title="Lettres fausses" />
          <ul className="flex flex-wrap gap-2">
            {wrongLetters.map(letter => (
              <li key={letter} className="input-border text-danger px-3 py-1 uppercase line-through">
                {letter}
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="wrong-words-title" className="min-w-40">
          <TertiaryTitle id="wrong-words-title" title="Mots faux" />
          <ul className="flex flex-wrap gap-2">
            {wrongWords.map(word => (
              <li key={word} className="input-border text-danger px-3 py-1 uppercase line-through">
                {word}
              </li>
            ))}
          </ul>
        </section>
      </div>

      <form onSubmit={handlePlayerGuess} className="flex flex-col items-center">
        <div className="flex gap-2">
          <label htmlFor="player-guess-input" className="sr-only">
            Lettre ou mot
          </label>
          <input
            type="text"
            className="input-field autofill-fix w-64 uppercase"
            value={playerGuess}
            onChange={e => setPlayerGuess(e.target.value)}
            maxLength={maskedWord.length}
            id="player-guess-input"
            placeholder="Lettre ou mot"
            autoComplete="off"
            disabled={status !== "PLAYING"}
          />
          <button type="submit" className="main-button" disabled={status !== "PLAYING"}>
            Proposer
          </button>
        </div>
        <p className="error-message">{errorMessage}</p>
      </form>

      {status === "WON" && (
        <p role="status" className="bg-surface-raised rounded-md border border-sky-950 px-6 py-3 text-lg font-bold">
          Félicitations, vous avez gagné !
        </p>
      )}
      {status === "LOST" && (
        <p
          role="status"
          className="bg-surface-raised border-danger/50 text-danger rounded-md border px-6 py-3 text-lg font-bold"
        >
          Dommage, vous avez perdu !
        </p>
      )}
    </div>
  );
};

export default GamePage;
