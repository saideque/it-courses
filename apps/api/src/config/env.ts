// Fail fast on a misconfigured environment instead of silently signing tokens
// with an `undefined` secret or connecting to no database.
const REQUIRED_SECRET_MIN = 32

export function validateEnv(): void {
  const errors: string[] = []

  if (!process.env.DATABASE_URL) {
    errors.push('DATABASE_URL is required')
  }

  for (const key of ['JWT_ACCESS_SECRET', 'JWT_REFRESH_SECRET'] as const) {
    const value = process.env[key]
    if (!value) {
      errors.push(`${key} is required`)
    } else if (value.length < REQUIRED_SECRET_MIN) {
      errors.push(`${key} must be at least ${REQUIRED_SECRET_MIN} characters`)
    }
  }

  if (
    process.env.JWT_ACCESS_SECRET &&
    process.env.JWT_ACCESS_SECRET === process.env.JWT_REFRESH_SECRET
  ) {
    errors.push('JWT_ACCESS_SECRET and JWT_REFRESH_SECRET must differ')
  }

  if (errors.length > 0) {
    throw new Error(
      `Invalid environment configuration:\n${errors.map((e) => `  - ${e}`).join('\n')}\n` +
        `See .env.example for the full list.`,
    )
  }
}
