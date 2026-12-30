CREATE TYPE "public"."content_post_status" AS ENUM('draft', 'published');--> statement-breakpoint
CREATE TYPE "public"."content_block_kind" AS ENUM('hero', 'announcement', 'faq');--> statement-breakpoint
CREATE TYPE "public"."content_message_status" AS ENUM('new', 'in_progress', 'resolved');--> statement-breakpoint
CREATE TYPE "public"."content_message_topic" AS ENUM('general', 'order', 'return', 'complaint', 'suggestion');--> statement-breakpoint
CREATE TYPE "public"."requests_reply_author" AS ENUM('customer', 'staff');--> statement-breakpoint
CREATE TYPE "public"."requests_request_status" AS ENUM('open', 'in_progress', 'fulfilled', 'declined', 'cancelled');--> statement-breakpoint
CREATE TABLE "content_post_categories" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" varchar(80) NOT NULL,
	"name" varchar(80) NOT NULL,
	"position" integer DEFAULT 0 NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "content_posts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" varchar(160) NOT NULL,
	"title" varchar(200) NOT NULL,
	"excerpt" varchar(300),
	"body" text NOT NULL,
	"meta_description" varchar(300),
	"cover_image_key" varchar(200),
	"category_id" uuid,
	"status" "content_post_status" DEFAULT 'draft' NOT NULL,
	"published_at" timestamp with time zone,
	"author_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "content_contact_messages" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar(80) NOT NULL,
	"mobile" varchar(11),
	"email" varchar(160),
	"topic" "content_message_topic" NOT NULL,
	"order_code" varchar(20),
	"message" text NOT NULL,
	"status" "content_message_status" DEFAULT 'new' NOT NULL,
	"admin_note" varchar(500),
	"handled_by" uuid,
	"handled_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "content_home_blocks" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"kind" "content_block_kind" NOT NULL,
	"title" varchar(200),
	"body" text,
	"link_url" varchar(300),
	"link_label" varchar(60),
	"image_key" varchar(200),
	"position" integer DEFAULT 0 NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"starts_at" timestamp with time zone,
	"ends_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "content_home_blocks_position_chk" CHECK ("content_home_blocks"."position" between 0 and 9999)
);
--> statement-breakpoint
CREATE TABLE "content_pages" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" varchar(80) NOT NULL,
	"title" varchar(200) NOT NULL,
	"body" text NOT NULL,
	"meta_description" varchar(300),
	"is_published" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "requests_replies" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"seq" integer GENERATED ALWAYS AS IDENTITY (sequence name "requests_replies_seq_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"request_id" uuid NOT NULL,
	"author_id" uuid NOT NULL,
	"author_role" "requests_reply_author" NOT NULL,
	"body" text NOT NULL,
	"internal" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "requests_requests" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"number" integer GENERATED ALWAYS AS IDENTITY (sequence name "requests_requests_number_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1001 CACHE 1),
	"user_id" uuid NOT NULL,
	"title" varchar(150) NOT NULL,
	"description" text NOT NULL,
	"part_number" varchar(80),
	"vehicle" varchar(120),
	"quantity" integer DEFAULT 1 NOT NULL,
	"status" "requests_request_status" DEFAULT 'open' NOT NULL,
	"awaiting_staff" boolean DEFAULT true NOT NULL,
	"product_id" uuid,
	"last_activity_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "requests_requests_quantity_chk" CHECK ("requests_requests"."quantity" between 1 and 100)
);
--> statement-breakpoint
CREATE TABLE "settings_entries" (
	"key" varchar(80) PRIMARY KEY NOT NULL,
	"value" jsonb NOT NULL,
	"updated_by" uuid,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "content_posts" ADD CONSTRAINT "content_posts_category_id_content_post_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."content_post_categories"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "requests_replies" ADD CONSTRAINT "requests_replies_request_id_requests_requests_id_fk" FOREIGN KEY ("request_id") REFERENCES "public"."requests_requests"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "content_post_categories_slug_uq" ON "content_post_categories" USING btree ("slug");--> statement-breakpoint
CREATE UNIQUE INDEX "content_posts_slug_uq" ON "content_posts" USING btree ("slug");--> statement-breakpoint
CREATE UNIQUE INDEX "content_posts_cover_uq" ON "content_posts" USING btree ("cover_image_key");--> statement-breakpoint
CREATE INDEX "content_posts_published_idx" ON "content_posts" USING btree ("status","published_at" DESC NULLS LAST,"id" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "content_posts_category_idx" ON "content_posts" USING btree ("category_id");--> statement-breakpoint
CREATE INDEX "content_posts_created_idx" ON "content_posts" USING btree ("created_at" DESC NULLS LAST,"id" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "content_contact_messages_status_idx" ON "content_contact_messages" USING btree ("status","created_at" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "content_contact_messages_created_idx" ON "content_contact_messages" USING btree ("created_at" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "content_home_blocks_kind_idx" ON "content_home_blocks" USING btree ("kind","is_active","position");--> statement-breakpoint
CREATE UNIQUE INDEX "content_home_blocks_image_uq" ON "content_home_blocks" USING btree ("image_key");--> statement-breakpoint
CREATE UNIQUE INDEX "content_pages_slug_uq" ON "content_pages" USING btree ("slug");--> statement-breakpoint
CREATE INDEX "requests_replies_request_idx" ON "requests_replies" USING btree ("request_id","created_at","seq");--> statement-breakpoint
CREATE UNIQUE INDEX "requests_requests_number_uq" ON "requests_requests" USING btree ("number");--> statement-breakpoint
CREATE INDEX "requests_requests_user_idx" ON "requests_requests" USING btree ("user_id","created_at" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "requests_requests_queue_idx" ON "requests_requests" USING btree ("status","awaiting_staff","last_activity_at" DESC NULLS LAST);--> statement-breakpoint
ALTER TABLE "reviews_reviews" DROP COLUMN "photo_keys";