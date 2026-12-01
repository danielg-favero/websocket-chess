-- AlterTable
ALTER TABLE "games" ADD COLUMN     "castling_rights" JSONB,
ADD COLUMN     "en_passant_target" JSONB;

-- Backfill
UPDATE "games" SET "castling_rights" = CASE
    WHEN "status" = 'NOT_STARTED' THEN '{"WHITE":{"kingSide":true,"queenSide":true},"BLACK":{"kingSide":true,"queenSide":true}}'::jsonb
    ELSE '{"WHITE":{"kingSide":false,"queenSide":false},"BLACK":{"kingSide":false,"queenSide":false}}'::jsonb
END;

-- AlterTable
ALTER TABLE "games" ALTER COLUMN "castling_rights" SET NOT NULL;
