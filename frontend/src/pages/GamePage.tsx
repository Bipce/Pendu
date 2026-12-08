import { Navigate } from "react-router";
import { useShallow } from "zustand/react/shallow";
import { useHangmanStore } from "../store/hangmanStore.ts";
import { useState } from "react";
import { ERROR_MESSAGES } from "../constantes.ts";

const GamePage = () => {
  const { room, game, guessLetter } = useHangmanStore(
    useShallow(s => ({ room: s.room, game: s.game, guessLetter: s.guessLetter })),
  );
  const [letter, setLetter] = useState("");
  const [errorMessage, setErrorMessage] = useState<string>();

  const handleGuessLetter = async () => {
    const res = await guessLetter({ letter });
    setLetter("");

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
        value={letter}
        onChange={e => setLetter(e.target.value)}
        maxLength={1}
        id="letter-input"
      />
      <button type="button" onClick={handleGuessLetter}>
        Proposer
      </button>
      {errorMessage}
      <p>{JSON.stringify(game.maskedWord)}</p>
    </div>
  );
};

export default GamePage;
