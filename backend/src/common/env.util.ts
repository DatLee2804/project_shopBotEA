export function getRequiredEnv(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(
      `Missing required environment variable: ${name}. Refusing to start without explicit configuration.`,
    );
  }
  return value;
}

export function validateRequiredBackendEnv(): void {
  getRequiredEnv('DATABASE_URL');
  getRequiredEnv('JWT_ACCESS_SECRET');
  getRequiredEnv('JWT_REFRESH_SECRET');
}
