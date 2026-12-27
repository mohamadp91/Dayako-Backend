CREATE TYPE "public"."promotions_discount_state" AS ENUM('scheduled', 'active', 'ended', 'cancelled');--> statement-breakpoint
CREATE TYPE "public"."promotions_discount_type" AS ENUM('percent', 'amount');--> statement-breakpoint
CREATE TABLE "promotions_coupon_redemptions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"coupon_id" uuid NOT NULL,
	"user_id" uuid NOT NULL,
	"order_id" uuid NOT NULL,
	"discount_amount" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"released_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "promotions_coupons" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"code" varchar(30) NOT NULL,
	"title" varchar(120),
	"type" "promotions_discount_type" NOT NULL,
	"value" integer NOT NULL,
	"max_discount" integer,
	"min_order_total" integer,
	"starts_at" timestamp with time zone,
	"ends_at" timestamp with time zone,
	"usage_limit" integer,
	"per_user_limit" integer DEFAULT 1 NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "promotions_coupons_value_chk" CHECK ("promotions_coupons"."value" > 0),
	CONSTRAINT "promotions_coupons_per_user_chk" CHECK ("promotions_coupons"."per_user_limit" > 0)
);
--> statement-breakpoint
CREATE TABLE "promotions_timed_discounts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"title" varchar(120) NOT NULL,
	"percent" integer NOT NULL,
	"product_ids" uuid[] NOT NULL,
	"starts_at" timestamp with time zone NOT NULL,
	"ends_at" timestamp with time zone NOT NULL,
	"state" "promotions_discount_state" DEFAULT 'scheduled' NOT NULL,
	"plan" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"applied_at" timestamp with time zone,
	"created_by" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "promotions_discounts_percent_chk" CHECK ("promotions_timed_discounts"."percent" between 1 and 90),
	CONSTRAINT "promotions_discounts_period_chk" CHECK ("promotions_timed_discounts"."ends_at" > "promotions_timed_discounts"."starts_at")
);
--> statement-breakpoint
ALTER TABLE "orders_orders" ADD COLUMN "coupon_code" varchar(40);--> statement-breakpoint
ALTER TABLE "promotions_coupon_redemptions" ADD CONSTRAINT "promotions_coupon_redemptions_coupon_id_promotions_coupons_id_fk" FOREIGN KEY ("coupon_id") REFERENCES "public"."promotions_coupons"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "promotions_redemptions_order_uq" ON "promotions_coupon_redemptions" USING btree ("order_id");--> statement-breakpoint
CREATE INDEX "promotions_redemptions_coupon_idx" ON "promotions_coupon_redemptions" USING btree ("coupon_id","released_at");--> statement-breakpoint
CREATE INDEX "promotions_redemptions_coupon_user_idx" ON "promotions_coupon_redemptions" USING btree ("coupon_id","user_id");--> statement-breakpoint
CREATE UNIQUE INDEX "promotions_coupons_code_uq" ON "promotions_coupons" USING btree ("code");--> statement-breakpoint
CREATE INDEX "promotions_discounts_start_idx" ON "promotions_timed_discounts" USING btree ("state","starts_at");--> statement-breakpoint
CREATE INDEX "promotions_discounts_end_idx" ON "promotions_timed_discounts" USING btree ("state","ends_at");--> statement-breakpoint
CREATE INDEX "promotions_discounts_products_idx" ON "promotions_timed_discounts" USING gin ("product_ids");