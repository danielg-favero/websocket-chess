-- AlterTable
ALTER TABLE "games" ADD COLUMN     "draw_offered_by" "Color",
ADD COLUMN     "halfmove_clock" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "position_history" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "winner" "Color";

-- Backfill
UPDATE "games" SET "winner" = CASE
    WHEN "turn" = 'WHITE' THEN 'BLACK'::"Color"
    ELSE 'WHITE'::"Color"
END WHERE "status" = 'CHECKMATE';
