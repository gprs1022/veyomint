-- Store payment webhook audit trail (parity with Academy payment_events)
CREATE TABLE "store_payment_events" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "store_order_id" UUID,
    "provider" TEXT NOT NULL,
    "provider_event_id" TEXT NOT NULL,
    "event_type" TEXT NOT NULL,
    "payload" JSONB NOT NULL,
    "processed_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "store_payment_events_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "store_payment_events_provider_event_id_key" ON "store_payment_events"("provider_event_id");
CREATE INDEX "idx_store_payment_events_order" ON "store_payment_events"("store_order_id");

ALTER TABLE "store_payment_events" ADD CONSTRAINT "store_payment_events_store_order_id_fkey"
    FOREIGN KEY ("store_order_id") REFERENCES "store_orders"("id") ON DELETE SET NULL ON UPDATE CASCADE;