-- AlterTable
ALTER TABLE "game_rooms" ADD COLUMN     "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- CreateIndex
CREATE INDEX "game_rooms_created_at_idx" ON "game_rooms"("created_at");
