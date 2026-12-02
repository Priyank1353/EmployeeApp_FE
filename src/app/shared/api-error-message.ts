import { HttpErrorResponse } from '@angular/common/http';

export function getApiErrorMessage(error: unknown, fallback: string): string {
  if (!(error instanceof HttpErrorResponse)) {
    return fallback;
  }

  if (error.status === 0) {
    return 'Could not reach the API. Make sure the backend is running at http://localhost:5192.';
  }

  const payload = error.error;
  if (isRecord(payload)) {
    const message = getString(payload['message']);
    if (message) {
      return message;
    }

    const validationMessage = getValidationMessage(payload['errors']);
    if (validationMessage) {
      return validationMessage;
    }

    const title = getString(payload['title']);
    if (title) {
      return title;
    }
  }

  return fallback;
}

function getValidationMessage(value: unknown): string | null {
  if (!isRecord(value)) {
    return null;
  }

  const messages = Object.values(value)
    .filter(Array.isArray)
    .flat()
    .filter((message): message is string => typeof message === 'string');

  return messages.length > 0 ? messages.join(' ') : null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function getString(value: unknown): string | null {
  return typeof value === 'string' && value.length > 0 ? value : null;
}
