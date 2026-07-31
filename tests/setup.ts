// Set at module level so imports don't fail
process.env.DATABASE_URL =
  process.env.DATABASE_URL ?? "postgresql://postgres:postgres@127.0.0.1:5432/app_db";
process.env.SESSION_SECRET =
  process.env.SESSION_SECRET ?? "test-secret-key-32chars-long!!";
