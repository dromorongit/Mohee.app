-- Pre-check: run this before applying the migration. It must return zero rows,
-- otherwise the unique index below cannot be created.
-- SELECT lower(username), count(*) FROM users GROUP BY 1 HAVING count(*) > 1;

-- Prisma cannot express functional indexes in schema.prisma, so this index is
-- added by hand. Because it is not represented in schema.prisma, `prisma
-- migrate dev` will report drift until the schema is reconciled; for now only
-- `prisma migrate deploy` should be used to apply migrations.

-- The existing unique index "users_username_key" on "users"("username") is kept
-- as-is. This index adds case-insensitive uniqueness on top of it.
CREATE UNIQUE INDEX "users_username_lower_key" ON "users" (lower("username"));
