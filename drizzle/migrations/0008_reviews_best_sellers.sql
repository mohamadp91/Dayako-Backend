CREATE TYPE "public"."reviews_review_status" AS ENUM('pending', 'published', 'rejected');--> statement-breakpoint
CREATE TABLE "reviews_reports" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"review_id" uuid NOT NULL,
	"user_id" uuid NOT NULL,
	"reason" varchar(200) NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"resolved_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "reviews_reviews" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"product_id" uuid NOT NULL,
	"order_item_id" uuid NOT NULL,
	"order_id" uuid NOT NULL,
	"user_id" uuid NOT NULL,
	"product_name" varchar(200) NOT NULL,
	"author_name" varchar(80),
	"rating" integer NOT NULL,
	"title" varchar(120),
	"body" text,
	"photo_keys" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"status" "reviews_review_status" NOT NULL,
	"moderation_note" varchar(200),
	"moderated_by" uuid,
	"moderated_at" timestamp with time zone,
	"helpful_count" integer DEFAULT 0 NOT NULL,
	"report_count" integer DEFAULT 0 NOT NULL,
	"reply_body" text,
	"replied_by" uuid,
	"replied_at" timestamp with time zone,
	"published_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "reviews_reviews_rating_chk" CHECK ("reviews_reviews"."rating" between 1 and 5)
);
--> statement-breakpoint
CREATE TABLE "reviews_votes" (
	"review_id" uuid NOT NULL,
	"user_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "reviews_votes_review_id_user_id_pk" PRIMARY KEY("review_id","user_id")
);
--> statement-breakpoint
ALTER TABLE "catalog_products" ADD COLUMN "auto_best_seller" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "reviews_reports" ADD CONSTRAINT "reviews_reports_review_id_reviews_reviews_id_fk" FOREIGN KEY ("review_id") REFERENCES "public"."reviews_reviews"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reviews_votes" ADD CONSTRAINT "reviews_votes_review_id_reviews_reviews_id_fk" FOREIGN KEY ("review_id") REFERENCES "public"."reviews_reviews"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "reviews_reports_review_user_uq" ON "reviews_reports" USING btree ("review_id","user_id");--> statement-breakpoint
CREATE INDEX "reviews_reports_open_idx" ON "reviews_reports" USING btree ("review_id","resolved_at");--> statement-breakpoint
CREATE UNIQUE INDEX "reviews_reviews_order_item_uq" ON "reviews_reviews" USING btree ("order_item_id");--> statement-breakpoint
CREATE INDEX "reviews_reviews_product_idx" ON "reviews_reviews" USING btree ("product_id","status","published_at" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "reviews_reviews_queue_idx" ON "reviews_reviews" USING btree ("status","created_at");--> statement-breakpoint
CREATE INDEX "reviews_reviews_user_idx" ON "reviews_reviews" USING btree ("user_id","created_at" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "reviews_reviews_reported_idx" ON "reviews_reviews" USING btree ("report_count");