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
  constructor(message, { status = 0, data = null } = {}) {
    super(message);
    this.name = 'AuthApiError';
    this.status = status;
    this.data = data;
  }
}

async function parseJsonSafely(response) {
  const rawText = await response.text();
  if (!rawText) {
    return null;
  }

  try {
    return JSON.parse(rawText);
  } catch {
    return null;
  }
}

function extractErrorMessage(data, status) {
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
  if (status === 401) return 'Invalid email or password.';
  if (status === 403) return 'You do not have permission to perform this action.';
  if (status === 409) return 'An account with this email already exists.';
  if (status >= 500) return 'The authentication server encountered an error. Please try again.';
  if (status > 0) return `Request failed with status ${status}.`;
  return 'Authentication request failed.';
}

async function postAuthJson(endpoint, payload) {
  let response;

  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
    });
  } catch {
    throw new AuthApiError(
      'Unable to connect to the authentication server. Please verify the backend is running and try again.',
      { status: 0, data: null }
    );
  }

  const data = await parseJsonSafely(response);

  if (!response.ok) {
    throw new AuthApiError(extractErrorMessage(data, response.status), {
      status: response.status,
      data,
    });
  }

  return data;
}

/**
 * Register a new user account via POST /auth/register.
 * Expected body: { name, email, password }
 */
export async function registerUser({ name, email, password } = {}) {
  return postAuthJson('/auth/register', {
    name: typeof name === 'string' ? name.trim() : '',
    email: typeof email === 'string' ? email.trim() : '',
    password: typeof password === 'string' ? password : '',
  });
}

/**
 * Authenticate an existing user via POST /auth/login.
 * Expected body: { email, password }
 */
export async function loginUser({ email, password } = {}) {
  return postAuthJson('/auth/login', {
    email: typeof email === 'string' ? email.trim() : '',
    password: typeof password === 'string' ? password : '',
  });
}
