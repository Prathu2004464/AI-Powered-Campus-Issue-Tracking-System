-- AlterTable
ALTER TABLE "Issue" ADD COLUMN     "latitude" DOUBLE PRECISION,
ADD COLUMN     "locationVerificationMessage" TEXT,
ADD COLUMN     "locationVerified" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "longitude" DOUBLE PRECISION;
