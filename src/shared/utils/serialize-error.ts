export interface SerializedError {
  name: string;
  message: string;
  stack?: string;
}

export function serializeError(err: unknown): SerializedError {
  if (err instanceof Error) {
    const serialized: SerializedError = {
      name: err.name,
      message: err.message,
    };
    if (err.stack) {
      serialized.stack = err.stack;
    }
    return serialized;
  }

  if (typeof err === 'object' && err !== null) {
    const record = err as Record<string, unknown>;
    return {
      name: typeof record.name === 'string' ? record.name : 'Error',
      message: typeof record.message === 'string' ? record.message : JSON.stringify(err),
    };
  }

  return {
    name: 'Error',
    message: String(err),
  };
}

export function errorContext(err: unknown): Record<string, unknown> {
  const serialized = serializeError(err);
  return {
    errorName: serialized.name,
    errorMessage: serialized.message,
    ...(serialized.stack ? { errorStack: serialized.stack } : {}),
  };
}
