const DEFAULT_API_BASE_URL = 'http://localhost:5000/api';

function resolveApiBaseUrl() {
  const configured = import.meta.env?.VITE_API_BASE_URL;
  if (typeof configured !== 'string') {
    return DEFAULT_API_BASE_URL;
  }

  const trimmed = configured.trim().replace(/\/+$/, '');
  if (!trimmed) {
    return DEFAULT_API_BASE_URL;
  }

  // Allow relative API paths (e.g. "/api") or standard HTTP(S) origins only.
  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('/')
  ) {
    return trimmed;
  }

  return DEFAULT_API_BASE_URL;
}

export const API_BASE_URL = resolveApiBaseUrl();

export class AuthApiError extends Error {
  constructor(message, { status = 0, data = null, code = null } = {}) {
    super(message);
    this.name = 'AuthApiError';
    this.status = status;
    this.data = data;
    this.code = code;
  }
}

async function parseJsonSafely(response) {
  const rawText = await response.text();
  if (!rawText) {
    return { data: null, invalidJson: false };
  }

  try {
    return { data: JSON.parse(rawText), invalidJson: false };
  } catch {
    return { data: null, invalidJson: true };
  }
}

function extractErrorMessage(data, status, unauthorizedFallback = 'Invalid email or password.') {
  if (data && typeof data === 'object') {
    if (typeof data.message === 'string' && data.message.trim()) {
      return data.message.trim();
    }
    if (typeof data.error === 'string' && data.error.trim()) {
      return data.error.trim();
    }
    if (Array.isArray(data.errors) && data.errors.length > 0) {
      const first = data.errors[0];
      if (typeof first === 'string' && first.trim()) {
        return first.trim();
      }
      if (first && typeof first === 'object') {
        const detail = first.message || first.msg;
        if (typeof detail === 'string' && detail.trim()) {
          return detail.trim();
        }
      }
    }
  }

  if (status === 400) return 'Please check your input and try again.';
  if (status === 401) return unauthorizedFallback;
  if (status === 403) return 'You do not have permission to perform this action.';
  if (status === 409) return 'An account with this email already exists.';
  if (status >= 500) return 'The authentication server encountered an error. Please try again.';
  if (status > 0) return `Request failed with status ${status}.`;
  return 'Authentication request failed.';
}

async function requestAuthJson(
  endpoint,
  {
    method = 'POST',
    body = undefined,
    headers = {},
    signal = undefined,
    unauthorizedFallback = 'Invalid email or password.',
    requireJson = false,
    validateResponse = null,
  } = {}
) {
  let response;

  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method,
      headers: {
        Accept: 'application/json',
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...headers,
      },
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
      ...(signal ? { signal } : {}),
    });
  } catch (err) {
    if (err?.name === 'AbortError') {
      throw err;
    }
    throw new AuthApiError(
      'Unable to connect to the authentication server. Please verify the backend is running and try again.',
      { status: 0, data: null }
    );
  }

  const { data, invalidJson } = await parseJsonSafely(response);

  if (!response.ok) {
    throw new AuthApiError(
      extractErrorMessage(data, response.status, unauthorizedFallback),
      {
        status: response.status,
        data,
      }
    );
  }

  if (requireJson && (invalidJson || data === null)) {
    throw new AuthApiError(
      'Received an unexpected response from the authentication server. Please try again.',
      {
        status: response.status,
        data: null,
        code: 'INVALID_RESPONSE',
      }
    );
  }

  if (typeof validateResponse === 'function') {
    validateResponse(data, response.status);
  }

  return data;
}

/**
 * Register a new user account via POST /auth/register.
 * Expected body: { name, email, password }
 */
export async function registerUser({ name, email, password } = {}) {
  return requestAuthJson('/auth/register', {
    method: 'POST',
    body: {
      name: typeof name === 'string' ? name.trim() : '',
      email: typeof email === 'string' ? email.trim() : '',
      password: typeof password === 'string' ? password : '',
    },
  });
}

/**
 * Authenticate an existing user via POST /auth/login.
 * Expected body: { email, password }
 */
export async function loginUser({ email, password } = {}) {
  return requestAuthJson('/auth/login', {
    method: 'POST',
    body: {
      email: typeof email === 'string' ? email.trim() : '',
      password: typeof password === 'string' ? password : '',
    },
  });
}

/**
 * Verify the active JWT and fetch the current authenticated user via GET /auth/me.
 * Never logs the token.
 */
export async function getCurrentUser(token, { signal } = {}) {
  const trimmedToken = typeof token === 'string' ? token.trim() : '';
  if (!trimmedToken) {
    throw new AuthApiError('Authentication token is missing.', {
      status: 401,
      data: null,
    });
  }

  return requestAuthJson('/auth/me', {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${trimmedToken}`,
    },
    signal,
    unauthorizedFallback: 'Your session has expired. Please sign in again.',
    requireJson: true,
    validateResponse: (data, status) => {
      if (
        !data ||
        typeof data !== 'object' ||
        Array.isArray(data) ||
        ('success' in data && data.success !== true) ||
        !data.user ||
        typeof data.user !== 'object' ||
        Array.isArray(data.user)
      ) {
        throw new AuthApiError(
          'Received an unexpected response from the authentication server. Please try again.',
          {
            status,
            data: null,
            code: 'INVALID_RESPONSE',
          }
        );
      }
    },
  });
}
