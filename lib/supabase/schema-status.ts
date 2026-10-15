export const ENVIRONMENT_PENDING_PATH = '/entorno-en-preparacion'

// PGRST202: PostgREST cannot find the function. 42883: Postgres undefined_function.
export function isMissingSchemaError(error: { code?: string } | null | undefined) {
  return error?.code === 'PGRST202' || error?.code === '42883'
}
