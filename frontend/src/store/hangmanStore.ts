import { create } from "zustand";
import { socket } from "../socket/socket.ts";
import type { Player, Room, RoomAckResponse, RoomResponse } from "../types/room.types.ts";
import type {
  AuthPayload,
  GuessLetterPayload,
  GuessWordPayload,
  JoinRoomPayload,
  SetOptionsPayload,
} from "../socket/socket.types.ts";
import type { Game, GameAckResponse } from "../types/game.types.ts";

interface HangmanData {
  isConnected: boolean;
  room: Room | undefined;
  game: Game | undefined;
  localPlayer: Player | undefined;
}

interface HangmanActions {
  connect: (username: string) => void;
  disconnect: () => void;
  createRoom: () => Promise<void>;
  joinRoom: (data: JoinRoomPayload) => Promise<RoomResponse>;
  setOptions: (roomOptions: SetOptionsPayload) => Promise<RoomAckResponse>;
  startGame: () => Promise<RoomAckResponse>;
  guessLetter: (data: GuessLetterPayload) => Promise<GameAckResponse>;
  guessWord: (data: GuessWordPayload) => Promise<GameAckResponse>;
}

type HangmanState = HangmanData & HangmanActions;

export const initialState: HangmanData = {
  isConnected: false,
  room: undefined,
  game: undefined,
  localPlayer: undefined,
};

export const useHangmanStore = create<HangmanState>(set => ({
  ...initialState,

  connect: username => {
    socket.auth = { username } satisfies AuthPayload;
    socket.connect();
  },

  disconnect: () => {
    socket.disconnect();
  },

  createRoom: async () => {
    const res = await socket.emitWithAck("create_room");
    if (res.isOk) set({ room: res.room });
  },

  joinRoom: async data => {
    const res = await socket.emitWithAck("join_room", data);
    if (res.isOk) set({ room: res.room });
    return res;
  },

  setOptions: async data => {
    return socket.emitWithAck("set_options", data);
  },

  startGame: async () => {
    return socket.emitWithAck("start_game");
  },

  guessLetter: async data => {
    return socket.emitWithAck("guess_letter", data);
  },

  guessWord: async data => {
    return socket.emitWithAck("guess_word", data);
  },
}));
