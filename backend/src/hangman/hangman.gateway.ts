import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from "@nestjs/websockets";
import { Server } from "socket.io";
import { plainToInstance } from "class-transformer";
import { JoinDto } from "./dto/join.dto";
import { validateSync } from "class-validator";
import { RoomsService } from "./rooms/rooms.service";
import type { Player, RoomAckResponse, RoomResponse, ServerRoomResponse } from "./rooms/rooms.types";
import type {
  ClientToServerEvents,
  GuessLetterPayload,
  GuessWordPayload,
  HangmanSocket,
  JoinRoomPayload,
  ServerToClientEvents,
  SetOptionsPayload,
} from "./hangman.socket.types";
import { getPublicGame, guessLetter, guessWord } from "./game/game.engine";
import type { GameAckResponse } from "./game/game.types";

@WebSocketGateway({ cors: { origin: "http://localhost:5173" } })
export class HangmanGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer() private readonly server!: Server<ClientToServerEvents, ServerToClientEvents>;

  constructor(private readonly roomsService: RoomsService) {}

  handleConnection(client: HangmanSocket) {
    // The username comes from the client-controlled handshake, so it is untrusted: type it as unknown.
    const username: unknown = client.handshake.auth.username;

    // Validate manually instead of with a ValidationPipe: handleConnection is not a @SubscribeMessage
    // handler, so no pipe runs on it. validateSync returns the list of violations (empty = valid).
    const instance = plainToInstance(JoinDto, { username });
    const errors = validateSync(instance, { whitelist: true });

    // Reject the connection when the username does not satisfy the DTO constraints.
    if (errors.length > 0) {
      client.disconnect();
      return;
    }

    client.data.username = instance.username;
    console.log(`${instance.username} connected (${client.id})`);
  }

  handleDisconnect(client: HangmanSocket) {
    if (!client.data.roomId) return;

    const room = this.roomsService.leave(client.data.roomId, client.id);
    if (!room) return;

    const publicRoom = this.roomsService.getPublic(room);
    this.server.to(room.id).emit("room_updated", publicRoom);
  }

  @SubscribeMessage("create_room")
  async createRoom(@ConnectedSocket() client: HangmanSocket): Promise<RoomResponse> {
    const player: Player = { id: client.id, username: client.data.username };
    const room = this.roomsService.create(player);

    await client.join(room.id);
    client.data.roomId = room.id;

    const publicRoom = this.roomsService.getPublic(room);

    return { isOk: true, room: publicRoom };
  }

  @SubscribeMessage("join_room")
  async joinRoom(
    @ConnectedSocket() client: HangmanSocket,
    @MessageBody() data: JoinRoomPayload,
  ): Promise<RoomResponse> {
    const player: Player = { id: client.id, username: client.data.username };

    const room = this.roomsService.get(data.roomId);
    if (!room) return { isOk: false, error: "ROOM_NOT_FOUND" };
    if (room.status !== "WAITING") return { isOk: false, error: "GAME_ALREADY_STARTED" };

    this.roomsService.join(data.roomId, player);
    await client.join(data.roomId);

    const publicRoom = this.roomsService.getPublic(room);

    client.data.roomId = room.id;
    client.to(room.id).emit("room_updated", publicRoom);

    return { isOk: true, room: publicRoom };
  }

  @SubscribeMessage("set_options")
  setRoomOptions(@ConnectedSocket() client: HangmanSocket, @MessageBody() data: SetOptionsPayload): RoomAckResponse {
    const res = this.getHostWaitingRoom(client);
    if (!res.isOk) return res;

    const room = res.room;
    this.roomsService.setOptions(room.id, data);

    const publicRoom = this.roomsService.getPublic(room);
    this.server.to(room.id).emit("room_updated", publicRoom);

    return { isOk: true };
  }

  @SubscribeMessage("start_game")
  startGame(@ConnectedSocket() client: HangmanSocket): RoomAckResponse {
    const res = this.getHostWaitingRoom(client);
    if (!res.isOk) return res;

    const room = res.room;
    const game = this.roomsService.startGame(room);

    const publicGame = getPublicGame(game);
    this.server.to(room.id).emit("game_updated", publicGame);

    const publicRoom = this.roomsService.getPublic(room);
    this.server.to(room.id).emit("room_updated", publicRoom);

    return { isOk: true };
  }

  @SubscribeMessage("guess_letter")
  guessLetter(@ConnectedSocket() client: HangmanSocket, @MessageBody() data: GuessLetterPayload): GameAckResponse {
    const roomRes = this.getPlayerRoom(client);
    if (!roomRes.isOk) return roomRes;

    const { room } = roomRes;
    if (!room.game) return { isOk: false, error: "GAME_NOT_STARTED" };

    const gameRes = guessLetter(room.game, data?.letter);
    if (!gameRes.isOk) return gameRes;

    const publicGame = getPublicGame(room.game);
    this.server.to(room.id).emit("game_updated", publicGame);

    if (publicGame.status !== "PLAYING") {
      this.roomsService.finishGame(room);

      const publicRoom = this.roomsService.getPublic(room);
      this.server.to(room.id).emit("room_updated", publicRoom);
    }

    return { isOk: true };
  }

  @SubscribeMessage("guess_word")
  guessWord(@ConnectedSocket() client: HangmanSocket, @MessageBody() data: GuessWordPayload): GameAckResponse {
    const roomRes = this.getPlayerRoom(client);
    if (!roomRes.isOk) return roomRes;

    const { room } = roomRes;
    if (!room.game) return { isOk: false, error: "GAME_NOT_STARTED" };

    const gameRes = guessWord(room.game, data?.word);
    if (!gameRes.isOk) return gameRes;

    const publicGame = getPublicGame(room.game);
    this.server.to(room.id).emit("game_updated", publicGame);

    if (publicGame.status !== "PLAYING") {
      this.roomsService.finishGame(room);

      const publicRoom = this.roomsService.getPublic(room);
      this.server.to(room.id).emit("room_updated", publicRoom);
    }

    return { isOk: true };
  }

  private getPlayerRoom(client: HangmanSocket): ServerRoomResponse {
    const roomId = client.data.roomId;
    if (!roomId) return { isOk: false, error: "ROOM_NOT_FOUND" };

    const room = this.roomsService.get(roomId);
    if (!room) return { isOk: false, error: "ROOM_NOT_FOUND" };

    return { isOk: true, room };
  }

  private getHostWaitingRoom(client: HangmanSocket): ServerRoomResponse {
    const res = this.getPlayerRoom(client);
    if (!res.isOk) return res;

    const room = res.room;
    if (room.hostId !== client.id) return { isOk: false, error: "NOT_HOST" };
    if (room.status !== "WAITING") return { isOk: false, error: "GAME_ALREADY_STARTED" };

    return res;
  }
}
