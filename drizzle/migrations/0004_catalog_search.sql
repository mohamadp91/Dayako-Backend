CREATE TABLE "catalog_favorites" (
	"user_id" uuid NOT NULL,
	"product_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "catalog_favorites_user_id_product_id_pk" PRIMARY KEY("user_id","product_id")
);
--> statement-breakpoint
CREATE TABLE "catalog_garage_vehicles" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"vehicle_model_id" uuid NOT NULL,
	"year" integer NOT NULL,
	"title" varchar(60),
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "catalog_products" ADD COLUMN "search_text" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "catalog_favorites" ADD CONSTRAINT "catalog_favorites_product_id_catalog_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."catalog_products"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "catalog_garage_vehicles" ADD CONSTRAINT "catalog_garage_vehicles_vehicle_model_id_catalog_vehicle_models_id_fk" FOREIGN KEY ("vehicle_model_id") REFERENCES "public"."catalog_vehicle_models"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "catalog_favorites_user_idx" ON "catalog_favorites" USING btree ("user_id","created_at" DESC NULLS LAST);--> statement-breakpoint
CREATE UNIQUE INDEX "catalog_garage_vehicles_user_model_year_uq" ON "catalog_garage_vehicles" USING btree ("user_id","vehicle_model_id","year");--> statement-breakpoint
CREATE INDEX "catalog_garage_vehicles_user_idx" ON "catalog_garage_vehicles" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "catalog_products_search_trgm_idx" ON "catalog_products" USING gin ("search_text" gin_trgm_ops);