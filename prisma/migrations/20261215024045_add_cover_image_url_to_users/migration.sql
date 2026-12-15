-- Nullable so existing profiles stay valid without a cover image.
ALTER TABLE "users" ADD COLUMN "cover_image_url" TEXT;
