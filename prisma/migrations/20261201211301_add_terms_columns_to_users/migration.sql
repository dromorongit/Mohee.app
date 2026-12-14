-- Both columns are nullable so existing accounts, including the admin account,
-- stay valid without needing to accept terms retroactively.
ALTER TABLE "users" ADD COLUMN "terms_accepted_at" TIMESTAMP(3);
ALTER TABLE "users" ADD COLUMN "terms_version" TEXT;
