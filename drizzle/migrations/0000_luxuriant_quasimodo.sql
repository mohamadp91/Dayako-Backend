CREATE TYPE "public"."users_role" AS ENUM('customer', 'admin', 'support', 'warehouse', 'editor');--> statement-breakpoint
CREATE TYPE "public"."users_status" AS ENUM('active', 'blocked');--> statement-breakpoint
CREATE TABLE "session_otp_challenges" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"mobile" varchar(11) NOT NULL,
	"code_hash" varchar(64) NOT NULL,
	"attempts" integer DEFAULT 0 NOT NULL,
	"max_attempts" integer NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"consumed_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "session_refresh_tokens" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"session_id" uuid NOT NULL,
	"token_hash" varchar(64) NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"used_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "session_sessions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"user_agent" varchar(255),
	"expires_at" timestamp with time zone NOT NULL,
	"revoked_at" timestamp with time zone,
	"last_used_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "users_accounts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"mobile" varchar(11) NOT NULL,
	"first_name" varchar(50),
	"last_name" varchar(50),
	"role" "users_role" DEFAULT 'customer' NOT NULL,
	"status" "users_status" DEFAULT 'active' NOT NULL,
	"internal_note" varchar(1000),
	"last_login_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "users_addresses" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"title" varchar(30) NOT NULL,
	"recipient_name" varchar(80) NOT NULL,
	"recipient_mobile" varchar(11) NOT NULL,
	"province" varchar(40) NOT NULL,
	"city" varchar(40) NOT NULL,
	"address_line" varchar(300) NOT NULL,
	"postal_code" varchar(10) NOT NULL,
	"is_default" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "session_refresh_tokens" ADD CONSTRAINT "session_refresh_tokens_session_id_session_sessions_id_fk" FOREIGN KEY ("session_id") REFERENCES "public"."session_sessions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "users_addresses" ADD CONSTRAINT "users_addresses_user_id_users_accounts_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users_accounts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "session_otp_challenges_mobile_created_at_idx" ON "session_otp_challenges" USING btree ("mobile","created_at" DESC NULLS LAST);--> statement-breakpoint
CREATE UNIQUE INDEX "session_refresh_tokens_hash_uq" ON "session_refresh_tokens" USING btree ("token_hash");--> statement-breakpoint
CREATE INDEX "session_refresh_tokens_session_idx" ON "session_refresh_tokens" USING btree ("session_id");--> statement-breakpoint
CREATE INDEX "session_sessions_user_idx" ON "session_sessions" USING btree ("user_id");--> statement-breakpoint
CREATE UNIQUE INDEX "users_accounts_mobile_uq" ON "users_accounts" USING btree ("mobile");--> statement-breakpoint
CREATE INDEX "users_accounts_created_at_idx" ON "users_accounts" USING btree ("created_at" DESC NULLS LAST,"id" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "users_addresses_user_idx" ON "users_addresses" USING btree ("user_id");--> statement-breakpoint
CREATE UNIQUE INDEX "users_addresses_one_default" ON "users_addresses" USING btree ("user_id") WHERE "users_addresses"."is_default";