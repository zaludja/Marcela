-- Id tabulek BetterAuthu a odkazy na zaměstnance: text → uuid.
-- Ručně upraveno: Drizzle nevygeneroval převod hodnot (USING) ani dočasné odebrání cizích klíčů a bez toho by migrace spadla.

-- 1. Přihlášení mají id od BetterAuthu, která nejsou UUID. Smažu je, zaměstnanci se jen znovu přihlásí.
DELETE FROM "session";--> statement-breakpoint

-- 2. Cizí klíče na user.id dočasně odeberu, během změny typu by si typy neodpovídaly.
ALTER TABLE "session" DROP CONSTRAINT "session_user_id_fkey";--> statement-breakpoint
ALTER TABLE "account" DROP CONSTRAINT "account_user_id_fkey";--> statement-breakpoint
ALTER TABLE "borrowing" DROP CONSTRAINT "borrowing_user_id_fkey";--> statement-breakpoint
ALTER TABLE "borrowing" DROP CONSTRAINT "borrowing_confirmed_by_fkey";--> statement-breakpoint
ALTER TABLE "purchase_request" DROP CONSTRAINT "purchase_request_user_id_fkey";--> statement-breakpoint
DROP INDEX "session_user_id_idx";--> statement-breakpoint
DROP INDEX "account_user_id_idx";--> statement-breakpoint
DROP INDEX "borrowing_user_idx";--> statement-breakpoint
DROP INDEX "purchase_request_user_idx";--> statement-breakpoint

-- 3. Změna typů. USING převede stávající hodnoty z textu na uuid, id dostanou výchozí gen_random_uuid().
ALTER TABLE "user" ALTER COLUMN "id" SET DATA TYPE uuid USING "id"::uuid;--> statement-breakpoint
ALTER TABLE "user" ALTER COLUMN "id" SET DEFAULT gen_random_uuid();--> statement-breakpoint
ALTER TABLE "session" ALTER COLUMN "id" SET DATA TYPE uuid USING "id"::uuid;--> statement-breakpoint
ALTER TABLE "session" ALTER COLUMN "id" SET DEFAULT gen_random_uuid();--> statement-breakpoint
ALTER TABLE "session" ALTER COLUMN "user_id" SET DATA TYPE uuid USING "user_id"::uuid;--> statement-breakpoint
ALTER TABLE "account" ALTER COLUMN "id" SET DATA TYPE uuid USING "id"::uuid;--> statement-breakpoint
ALTER TABLE "account" ALTER COLUMN "id" SET DEFAULT gen_random_uuid();--> statement-breakpoint
ALTER TABLE "account" ALTER COLUMN "user_id" SET DATA TYPE uuid USING "user_id"::uuid;--> statement-breakpoint
ALTER TABLE "verification" ALTER COLUMN "id" SET DATA TYPE uuid USING "id"::uuid;--> statement-breakpoint
ALTER TABLE "verification" ALTER COLUMN "id" SET DEFAULT gen_random_uuid();--> statement-breakpoint
ALTER TABLE "borrowing" ALTER COLUMN "user_id" SET DATA TYPE uuid USING "user_id"::uuid;--> statement-breakpoint
ALTER TABLE "borrowing" ALTER COLUMN "confirmed_by" SET DATA TYPE uuid USING "confirmed_by"::uuid;--> statement-breakpoint
ALTER TABLE "purchase_request" ALTER COLUMN "user_id" SET DATA TYPE uuid USING "user_id"::uuid;--> statement-breakpoint

-- 4. Indexy a cizí klíče zpátky se stejnými pravidly jako předtím.
CREATE INDEX "session_user_id_idx" ON "session" USING btree ("user_id" uuid_ops);--> statement-breakpoint
CREATE INDEX "account_user_id_idx" ON "account" USING btree ("user_id" uuid_ops);--> statement-breakpoint
CREATE INDEX "borrowing_user_idx" ON "borrowing" USING btree ("user_id" uuid_ops);--> statement-breakpoint
CREATE INDEX "purchase_request_user_idx" ON "purchase_request" USING btree ("user_id" uuid_ops);--> statement-breakpoint
ALTER TABLE "session" ADD CONSTRAINT "session_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "account" ADD CONSTRAINT "account_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "borrowing" ADD CONSTRAINT "borrowing_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "borrowing" ADD CONSTRAINT "borrowing_confirmed_by_fkey" FOREIGN KEY ("confirmed_by") REFERENCES "user"("id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "purchase_request" ADD CONSTRAINT "purchase_request_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE;
