declare global {
  interface ImportMetaEnv {
    readonly VITE_NEON_AUTH_URL: string;
    readonly VITE_CLOUDINARY_CLOUD_NAME: string;
    readonly VITE_SENTRY_DSN: string;
    readonly VITE_SENTRY_ENVIRONMENT: string;
  }
}

export function neonAuthUrl(): string {
  const value: unknown = import.meta.env.VITE_NEON_AUTH_URL;
  if (typeof value !== 'string' || value.length === 0) {
    throw new Error('Invalid environment: VITE_NEON_AUTH_URL: is required');
  }
  return value;
}

export function cloudinaryCloudName(): string {
  const value: unknown = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
  if (typeof value !== 'string' || value.length === 0) {
    throw new Error(
      'Invalid environment: VITE_CLOUDINARY_CLOUD_NAME: is required',
    );
  }
  return value;
}

export function sentryDsn(): string | undefined {
  const value: unknown = import.meta.env.VITE_SENTRY_DSN;
  return typeof value === 'string' && value.length > 0 ? value : undefined;
}

export function sentryEnvironment(): string {
  const value: unknown = import.meta.env.VITE_SENTRY_ENVIRONMENT;
  return typeof value === 'string' && value.length > 0 ? value : 'development';
}
