-- CreateEnum
CREATE TYPE "Color" AS ENUM ('WHITE', 'BLACK');

-- CreateEnum
CREATE TYPE "GameStatus" AS ENUM ('NOT_STARTED', 'PLAYING', 'CHECKMATE', 'RESIGNED', 'DRAW');

-- CreateEnum
CREATE TYPE "GameRoomStatus" AS ENUM ('CREATED', 'WAITING_OPPONENT', 'WAITING_GAME_START', 'STARTED', 'FINISHED');

-- CreateTable
CREATE TABLE "games" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "board" JSONB NOT NULL,
    "turn" "Color" NOT NULL,
    "captured_pieces" JSONB NOT NULL,
    "status" "GameStatus" NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "games_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "game_rooms" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "game_id" UUID NOT NULL,
    "status" "GameRoomStatus" NOT NULL DEFAULT 'CREATED',

    CONSTRAINT "game_rooms_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "players" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "user_id" UUID NOT NULL,
    "game_room_id" UUID NOT NULL,
    "color" "Color" NOT NULL,

    CONSTRAINT "players_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "game_rooms_game_id_key" ON "game_rooms"("game_id");

-- CreateIndex
CREATE UNIQUE INDEX "players_user_id_game_room_id_key" ON "players"("user_id", "game_room_id");

-- CreateIndex
CREATE UNIQUE INDEX "players_game_room_id_color_key" ON "players"("game_room_id", "color");

-- AddForeignKey
ALTER TABLE "game_rooms" ADD CONSTRAINT "game_rooms_game_id_fkey" FOREIGN KEY ("game_id") REFERENCES "games"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "players" ADD CONSTRAINT "players_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "players" ADD CONSTRAINT "players_game_room_id_fkey" FOREIGN KEY ("game_room_id") REFERENCES "game_rooms"("id") ON DELETE CASCADE ON UPDATE CASCADE;
