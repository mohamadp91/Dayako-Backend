CREATE TYPE "public"."orders_order_status" AS ENUM('pending_payment', 'preparing', 'shipped', 'delivered', 'cancelled');--> statement-breakpoint
CREATE TYPE "public"."orders_payment_method" AS ENUM('online', 'cod');--> statement-breakpoint
CREATE TYPE "public"."orders_payment_status" AS ENUM('pending', 'paid', 'failed');--> statement-breakpoint
CREATE TABLE "orders_cart_items" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"cart_id" uuid NOT NULL,
	"product_id" uuid NOT NULL,
	"quantity" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "orders_cart_items_qty_chk" CHECK ("orders_cart_items"."quantity" > 0)
);
--> statement-breakpoint
CREATE TABLE "orders_carts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "orders_order_items" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"order_id" uuid NOT NULL,
	"position" integer DEFAULT 0 NOT NULL,
	"product_id" uuid NOT NULL,
	"name" varchar(200) NOT NULL,
	"sku" varchar(64) NOT NULL,
	"image_key" varchar(200),
	"unit_price" integer NOT NULL,
	"quantity" integer NOT NULL,
	"line_total" integer NOT NULL,
	CONSTRAINT "orders_order_items_qty_chk" CHECK ("orders_order_items"."quantity" > 0)
);
--> statement-breakpoint
CREATE TABLE "orders_orders" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"number" integer GENERATED ALWAYS AS IDENTITY (sequence name "orders_orders_number_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 24081 CACHE 1),
	"user_id" uuid NOT NULL,
	"status" "orders_order_status" NOT NULL,
	"payment_method" "orders_payment_method" NOT NULL,
	"payment_status" "orders_payment_status" DEFAULT 'pending' NOT NULL,
	"idempotency_key" varchar(80) NOT NULL,
	"address" jsonb NOT NULL,
	"items_total" integer NOT NULL,
	"discount_total" integer DEFAULT 0 NOT NULL,
	"shipping_fee" integer DEFAULT 0 NOT NULL,
	"total" integer NOT NULL,
	"commission_rate_bp" integer,
	"commission_amount" integer,
	"note" varchar(300),
	"expires_at" timestamp with time zone,
	"paid_at" timestamp with time zone,
	"shipped_at" timestamp with time zone,
	"delivered_at" timestamp with time zone,
	"cancelled_at" timestamp with time zone,
	"cancel_reason" varchar(200),
	"version" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "orders_orders_total_chk" CHECK ("orders_orders"."total" >= 0)
);
--> statement-breakpoint
CREATE TABLE "orders_status_history" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"seq" integer GENERATED ALWAYS AS IDENTITY (sequence name "orders_status_history_seq_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"order_id" uuid NOT NULL,
	"status" "orders_order_status" NOT NULL,
	"note" varchar(200),
	"actor_id" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "shipping_couriers" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar(80) NOT NULL,
	"tracking_url_template" varchar(300),
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "shipping_shipments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"order_id" uuid NOT NULL,
	"courier_id" uuid NOT NULL,
	"tracking_code" varchar(80) NOT NULL,
	"shipped_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "orders_cart_items" ADD CONSTRAINT "orders_cart_items_cart_id_orders_carts_id_fk" FOREIGN KEY ("cart_id") REFERENCES "public"."orders_carts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "orders_order_items" ADD CONSTRAINT "orders_order_items_order_id_orders_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."orders_orders"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "orders_status_history" ADD CONSTRAINT "orders_status_history_order_id_orders_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."orders_orders"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "shipping_shipments" ADD CONSTRAINT "shipping_shipments_courier_id_shipping_couriers_id_fk" FOREIGN KEY ("courier_id") REFERENCES "public"."shipping_couriers"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "orders_cart_items_cart_product_uq" ON "orders_cart_items" USING btree ("cart_id","product_id");--> statement-breakpoint
CREATE UNIQUE INDEX "orders_carts_user_uq" ON "orders_carts" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "orders_order_items_order_idx" ON "orders_order_items" USING btree ("order_id","position");--> statement-breakpoint
CREATE INDEX "orders_order_items_product_idx" ON "orders_order_items" USING btree ("product_id");--> statement-breakpoint
CREATE UNIQUE INDEX "orders_orders_number_uq" ON "orders_orders" USING btree ("number");--> statement-breakpoint
CREATE UNIQUE INDEX "orders_orders_user_key_uq" ON "orders_orders" USING btree ("user_id","idempotency_key");--> statement-breakpoint
CREATE INDEX "orders_orders_user_idx" ON "orders_orders" USING btree ("user_id","created_at" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "orders_orders_status_idx" ON "orders_orders" USING btree ("status","created_at" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "orders_orders_expiry_idx" ON "orders_orders" USING btree ("status","expires_at");--> statement-breakpoint
CREATE INDEX "orders_status_history_order_idx" ON "orders_status_history" USING btree ("order_id","created_at","seq");--> statement-breakpoint
CREATE UNIQUE INDEX "shipping_couriers_name_uq" ON "shipping_couriers" USING btree ("name");--> statement-breakpoint
CREATE UNIQUE INDEX "shipping_shipments_order_uq" ON "shipping_shipments" USING btree ("order_id");