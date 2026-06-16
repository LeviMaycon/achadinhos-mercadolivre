export class ExtensionError extends Error {
  constructor(
    message: string,
    public readonly code: string,
    public readonly context?: Record<string, unknown>
  ) {
    super(message);
    this.name = 'ExtensionError';
  }
}

export class StorageError extends ExtensionError {
  constructor(message: string, context?: Record<string, unknown>) {
    super(message, 'STORAGE_ERROR', context);
    this.name = 'StorageError';
  }
}

export class ContentScriptError extends ExtensionError {
  constructor(message: string, context?: Record<string, unknown>) {
    super(message, 'CONTENT_SCRIPT_ERROR', context);
    this.name = 'ContentScriptError';
  }
}

export class MessageError extends ExtensionError {
  constructor(message: string, context?: Record<string, unknown>) {
    super(message, 'MESSAGE_ERROR', context);
    this.name = 'MessageError';
  }
}
