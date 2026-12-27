CREATE TYPE "public"."payments_transaction_status" AS ENUM('pending', 'paid', 'failed');--> statement-breakpoint
CREATE TABLE "payments_settlement_orders" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"settlement_id" uuid NOT NULL,
	"order_id" uuid NOT NULL,
	"order_number" integer NOT NULL,
	"method" varchar(8) NOT NULL,
	"goods" integer NOT NULL,
	"shipping_fee" integer NOT NULL,
	"commission" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "payments_settlements" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"number" integer GENERATED ALWAYS AS IDENTITY (sequence name "payments_settlements_number_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1001 CACHE 1),
	"from_at" timestamp with time zone NOT NULL,
	"to_at" timestamp with time zone NOT NULL,
	"order_count" integer NOT NULL,
	"goods_total" integer NOT NULL,
	"commission_total" integer NOT NULL,
	"online_collected" integer NOT NULL,
	"cod_collected" integer NOT NULL,
	"net_due" integer NOT NULL,
	"note" varchar(300),
	"paid_at" timestamp with time zone,
	"payout_reference" varchar(100),
	"created_by" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "payments_transactions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"order_id" uuid NOT NULL,
	"user_id" uuid NOT NULL,
	"amount" integer NOT NULL,
	"status" "payments_transaction_status" DEFAULT 'pending' NOT NULL,
	"gateway" varchar(30) NOT NULL,
	"authority" varchar(120) NOT NULL,
	"redirect_url" varchar(500) NOT NULL,
	"ref_id" varchar(100),
	"card_pan" varchar(30),
	"fail_reason" varchar(100),
	"refund_required" boolean DEFAULT false NOT NULL,
	"refunded_at" timestamp with time zone,
	"refund_note" varchar(200),
	"verified_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "payments_transactions_amount_chk" CHECK ("payments_transactions"."amount" > 0)
);
--> statement-breakpoint
ALTER TABLE "payments_settlement_orders" ADD CONSTRAINT "payments_settlement_orders_settlement_id_payments_settlements_id_fk" FOREIGN KEY ("settlement_id") REFERENCES "public"."payments_settlements"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "payments_settlement_orders_order_uq" ON "payments_settlement_orders" USING btree ("order_id");--> statement-breakpoint
CREATE INDEX "payments_settlement_orders_settlement_idx" ON "payments_settlement_orders" USING btree ("settlement_id");--> statement-breakpoint
CREATE UNIQUE INDEX "payments_settlements_number_uq" ON "payments_settlements" USING btree ("number");--> statement-breakpoint
CREATE INDEX "payments_settlements_created_idx" ON "payments_settlements" USING btree ("created_at" DESC NULLS LAST);--> statement-breakpoint
CREATE UNIQUE INDEX "payments_transactions_authority_uq" ON "payments_transactions" USING btree ("authority");--> statement-breakpoint
CREATE INDEX "payments_transactions_order_idx" ON "payments_transactions" USING btree ("order_id","created_at" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "payments_transactions_status_idx" ON "payments_transactions" USING btree ("status","created_at");--> statement-breakpoint
CREATE INDEX "payments_transactions_refund_idx" ON "payments_transactions" USING btree ("refund_required","refunded_at");