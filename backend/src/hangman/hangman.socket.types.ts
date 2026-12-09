import { DefaultEventsMap, Socket } from "socket.io";
import { PublicRoom, RoomAckResponse, RoomOptions, RoomResponse } from "./rooms/rooms.types";
import { GameAckResponse, PublicGame } from "./game/game.types";

export interface ServerToClientEvents {
  room_updated: (room: PublicRoom) => void;
  game_updated: (game: PublicGame) => void;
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

export interface HangmanSocketData {
  username: string;
  roomId?: string;
}

export type HangmanSocket = Socket<ClientToServerEvents, ServerToClientEvents, DefaultEventsMap, HangmanSocketData>;
