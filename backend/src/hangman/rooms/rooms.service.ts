import { Injectable } from "@nestjs/common";
import { Player, PublicRoom, Room, RoomOptions } from "./rooms.types";
import { Game } from "../game/game.types";
import { createGame } from "../game/game.engine";

@Injectable()
export class RoomsService {
  private readonly rooms = new Map<string, Room>();

  create(host: Player): Room {
    const roomId = crypto.randomUUID().slice(0, 6);
    const room: Room = {
      id: roomId,
      hostId: host.id,
      players: [host],
      difficulty: "MEDIUM",
      lives: 6,
      status: "WAITING",
      game: null,
    };

    this.rooms.set(roomId, room);

    return room;
  }

  get(roomId: string): Room | undefined {
    return this.rooms.get(roomId);
  }

  getPublic(room: Room): PublicRoom {
    const { game, ...publicRoom } = room;
    return publicRoom;
  }

  join(roomId: string, player: Player): Room | undefined {
    const room = this.get(roomId);

    if (!room) return undefined;
    room.players.push(player);

    return room;
  }

  leave(roomId: string, playerId: string): Room | undefined {
    const room = this.get(roomId);
    if (!room) return undefined;

    const players = room.players.filter(p => p.id !== playerId);
    room.players = players;

    if (players.length === 0) {
      this.rooms.delete(roomId);
      return undefined;
    }

    if (playerId === room.hostId) room.hostId = players[0].id;

    return room;
  }

  setOptions(roomId: string, options: Partial<RoomOptions>): Room | undefined {
    const room = this.get(roomId);

    if (!room) return undefined;
    if (options.difficulty !== undefined) room.difficulty = options.difficulty;
    if (options.lives !== undefined) room.lives = options.lives;

    return room;
  }

  startGame(room: Room): Game {
    room.status = "PLAYING";

    const game = createGame(room);
    room.game = game;

    return game;
  }

  finishGame(room: Room): void {
    room.status = "FINISHED";
  }
}
