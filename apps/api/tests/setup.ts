// Runs after dotenv/config. Tests verify app logic, not external infra, so we
// drop REDIS_URL here — the rate limiter falls back to its in-memory store and
// we avoid a live Redis connection (and its errors) during the test run.
delete process.env.REDIS_URL
