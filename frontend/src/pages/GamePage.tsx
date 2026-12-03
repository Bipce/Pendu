import { Navigate } from "react-router";
import { useShallow } from "zustand/react/shallow";
import { useHangmanStore } from "../store/hangmanStore.ts";

const GamePage = () => {
  const { room, game } = useHangmanStore(useShallow(s => ({ room: s.room, game: s.game })));

  if (!room) return <Navigate to="/menu" replace />;
  if (room.status === "WAITING") return <Navigate to="/lobby" replace />;

  if (!game) return <p>Chargement...</p>;

  return <div>Partie en cours {JSON.stringify(game)}</div>;
};

export default GamePage;
