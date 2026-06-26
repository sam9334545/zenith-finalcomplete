CREATE TABLE "locations" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" varchar(256) NOT NULL,
	"name" varchar(256) NOT NULL,
	"lat" double precision NOT NULL,
	"lng" double precision NOT NULL,
	"timezone" varchar(256) DEFAULT 'Asia/Kolkata',
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "observations" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" varchar(256) NOT NULL,
	"target_id" varchar(256) NOT NULL,
	"target_name" varchar(256) NOT NULL,
	"notes" varchar(1024),
	"observed_at" timestamp DEFAULT now(),
	"location_name" varchar(256),
	"lat" double precision,
	"lng" double precision,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "preferences" (
	"user_id" varchar(256) PRIMARY KEY NOT NULL,
	"units" varchar(50) DEFAULT 'metric' NOT NULL,
	"min_score" integer DEFAULT 60 NOT NULL,
	"auto_rotate" boolean DEFAULT false NOT NULL,
	"updated_at" timestamp DEFAULT now()
);
