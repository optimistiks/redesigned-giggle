CREATE TABLE "grammy_sessions" (
	"key" varchar(512) PRIMARY KEY NOT NULL,
	"value" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "incoming_telegram_messages" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" bigint,
	"chat_id" bigint NOT NULL,
	"message_id" integer NOT NULL,
	"message_at" timestamp with time zone NOT NULL
);
