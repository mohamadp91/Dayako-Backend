CREATE TYPE "public"."catalog_product_label" AS ENUM('popular', 'best_seller');--> statement-breakpoint
CREATE TYPE "public"."catalog_product_status" AS ENUM('draft', 'published', 'hidden');--> statement-breakpoint
CREATE TYPE "public"."catalog_reservation_status" AS ENUM('reserved', 'released');--> statement-breakpoint
CREATE TABLE "catalog_product_fitments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"product_id" uuid NOT NULL,
	"vehicle_model_id" uuid NOT NULL,
	"year_from" integer NOT NULL,
	"year_to" integer NOT NULL,
	CONSTRAINT "catalog_product_fitments_years_chk" CHECK ("catalog_product_fitments"."year_to" >= "catalog_product_fitments"."year_from")
);
--> statement-breakpoint
CREATE TABLE "catalog_product_images" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"product_id" uuid NOT NULL,
	"key" varchar(200) NOT NULL,
	"position" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "catalog_product_labels" (
	"product_id" uuid NOT NULL,
	"label" "catalog_product_label" NOT NULL,
	CONSTRAINT "catalog_product_labels_product_id_label_pk" PRIMARY KEY("product_id","label")
);
--> statement-breakpoint
CREATE TABLE "catalog_product_specs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"product_id" uuid NOT NULL,
	"name" varchar(80) NOT NULL,
	"value" varchar(200) NOT NULL,
	"position" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "catalog_products" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" varchar(160) NOT NULL,
	"sku" varchar(64) NOT NULL,
	"part_number" varchar(64),
	"name" varchar(200) NOT NULL,
	"description" text,
	"category_id" uuid NOT NULL,
	"brand_id" uuid,
	"price" integer NOT NULL,
	"compare_at_price" integer,
	"stock" integer DEFAULT 0 NOT NULL,
	"is_universal" boolean DEFAULT false NOT NULL,
	"status" "catalog_product_status" DEFAULT 'draft' NOT NULL,
	"published_at" timestamp with time zone,
	"favorite_count" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "catalog_products_price_chk" CHECK ("catalog_products"."price" > 0),
	CONSTRAINT "catalog_products_stock_chk" CHECK ("catalog_products"."stock" >= 0),
	CONSTRAINT "catalog_products_compare_chk" CHECK ("catalog_products"."compare_at_price" is null or "catalog_products"."compare_at_price" > "catalog_products"."price")
);
--> statement-breakpoint
CREATE TABLE "catalog_stock_reservations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"order_id" uuid NOT NULL,
	"product_id" uuid NOT NULL,
	"quantity" integer NOT NULL,
	"status" "catalog_reservation_status" DEFAULT 'reserved' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"released_at" timestamp with time zone,
	CONSTRAINT "catalog_stock_reservations_qty_chk" CHECK ("catalog_stock_reservations"."quantity" > 0)
);
--> statement-breakpoint
ALTER TABLE "catalog_product_fitments" ADD CONSTRAINT "catalog_product_fitments_product_id_catalog_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."catalog_products"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "catalog_product_fitments" ADD CONSTRAINT "catalog_product_fitments_vehicle_model_id_catalog_vehicle_models_id_fk" FOREIGN KEY ("vehicle_model_id") REFERENCES "public"."catalog_vehicle_models"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "catalog_product_images" ADD CONSTRAINT "catalog_product_images_product_id_catalog_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."catalog_products"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "catalog_product_labels" ADD CONSTRAINT "catalog_product_labels_product_id_catalog_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."catalog_products"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "catalog_product_specs" ADD CONSTRAINT "catalog_product_specs_product_id_catalog_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."catalog_products"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "catalog_products" ADD CONSTRAINT "catalog_products_category_id_catalog_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."catalog_categories"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "catalog_products" ADD CONSTRAINT "catalog_products_brand_id_catalog_brands_id_fk" FOREIGN KEY ("brand_id") REFERENCES "public"."catalog_brands"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "catalog_stock_reservations" ADD CONSTRAINT "catalog_stock_reservations_product_id_catalog_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."catalog_products"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "catalog_product_fitments_product_idx" ON "catalog_product_fitments" USING btree ("product_id");--> statement-breakpoint
CREATE INDEX "catalog_product_fitments_model_idx" ON "catalog_product_fitments" USING btree ("vehicle_model_id","year_from","year_to");--> statement-breakpoint
CREATE INDEX "catalog_product_images_product_idx" ON "catalog_product_images" USING btree ("product_id","position");--> statement-breakpoint
CREATE UNIQUE INDEX "catalog_product_images_key_uq" ON "catalog_product_images" USING btree ("key");--> statement-breakpoint
CREATE INDEX "catalog_product_specs_product_idx" ON "catalog_product_specs" USING btree ("product_id","position");--> statement-breakpoint
CREATE UNIQUE INDEX "catalog_products_slug_uq" ON "catalog_products" USING btree ("slug");--> statement-breakpoint
CREATE UNIQUE INDEX "catalog_products_sku_uq" ON "catalog_products" USING btree ("sku");--> statement-breakpoint
CREATE INDEX "catalog_products_published_idx" ON "catalog_products" USING btree ("status","published_at" DESC NULLS LAST,"id" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "catalog_products_price_idx" ON "catalog_products" USING btree ("status","price","id");--> statement-breakpoint
CREATE INDEX "catalog_products_category_idx" ON "catalog_products" USING btree ("category_id");--> statement-breakpoint
CREATE INDEX "catalog_products_brand_idx" ON "catalog_products" USING btree ("brand_id");--> statement-breakpoint
CREATE INDEX "catalog_products_created_at_idx" ON "catalog_products" USING btree ("created_at" DESC NULLS LAST,"id" DESC NULLS LAST);--> statement-breakpoint
CREATE UNIQUE INDEX "catalog_stock_reservations_order_product_uq" ON "catalog_stock_reservations" USING btree ("order_id","product_id");