import { Socket } from "socket.io-client";
import type { Room, RoomAckResponse, RoomOptions, RoomResponse } from "../types/room.types.ts";
import type { Game, GameAckResponse } from "../types/game.types.ts";

export interface ServerToClientEvents {
  room_updated: (room: Room) => void;
  game_updated: (game: Game) => void;
}

export interface ClientToServerEvents {
  create_room: (ack: (res: RoomResponse) => void) => void;
  join_room: (payload: JoinRoomPayload, ack: (res: RoomResponse) => void) => void;
  set_options: (payload: SetOptionsPayload, ack: (res: RoomAckResponse) => void) => void;
  start_game: (ack: (res: RoomAckResponse) => void) => void;
  guess_letter: (payload: GuessLetterPayload, ack: (res: GameAckResponse) => void) => void;
  guess_word: (payload: GuessWordPayload, ack: (res: GameAckResponse) => void) => void;
}

export interface JoinRoomPayload {
  roomId: string;
}

export interface GuessLetterPayload {
  letter: string;
}

export interface GuessWordPayload {
  word: string;
}

export type SetOptionsPayload = Partial<RoomOptions>;

export interface AuthPayload {
  username: string;
}

export type HangmanSocket = Socket<ServerToClientEvents, ClientToServerEvents>;
