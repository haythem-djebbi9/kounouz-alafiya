-- Commandes passées depuis un compte client : rattachées au compte pour que
-- le client les retrouve dans « Mes commandes ». Colonne facultative : les
-- commandes existantes (sans compte ou saisies par l'équipe) restent valides.

-- AlterTable
ALTER TABLE "orders" ADD COLUMN     "customer_user_id" TEXT;

-- CreateIndex
CREATE INDEX "orders_customer_user_id_idx" ON "orders"("customer_user_id");

-- AddForeignKey
ALTER TABLE "orders" ADD CONSTRAINT "orders_customer_user_id_fkey" FOREIGN KEY ("customer_user_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
