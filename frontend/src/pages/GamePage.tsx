import { Navigate } from "react-router";
import { useShallow } from "zustand/react/shallow";
import { useHangmanStore } from "../store/hangmanStore.ts";
import { useState } from "react";
import { ERROR_MESSAGES } from "../constantes.ts";

const GamePage = () => {
  const { room, game, guessLetter, guessWord } = useHangmanStore(
    useShallow(s => ({ room: s.room, game: s.game, guessLetter: s.guessLetter, guessWord: s.guessWord })),
  );
  const [playerGuess, setPlayerGuess] = useState("");
  const [errorMessage, setErrorMessage] = useState<string>();

  const handlePlayerGuess = async () => {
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

  return (
    <div className="flex flex-col">
      {JSON.stringify(game)}
      <input
        type="text"
        className="input-field"
        value={playerGuess}
        onChange={e => setPlayerGuess(e.target.value)}
        maxLength={game.maskedWord.length}
        id="player-guess-input"
        disabled={game.status !== "PLAYING"}
      />

      <button type="button" onClick={handlePlayerGuess} className="main-button" disabled={game.status !== "PLAYING"}>
        Proposer
      </button>

      {errorMessage}
      <p>{JSON.stringify(game.maskedWord)}</p>

      {game.status === "WON" && <p>Félicitations, vous avez gagné !</p>}
      {game.status === "LOST" && <p>Dommage, vous avez perdu !</p>}
    </div>
  );
};

export default GamePage;
