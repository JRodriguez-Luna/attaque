const API_BASE_URL = 'http://localhost:3000/api';
const SIGN_IN_PATH = '/sign-in';

type ApiErrorBody = {
  error?: string;
};

type ApiRequestOptions = {
  method?: string;
  body?: unknown;
  headers?: Record<string, string>;
};

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export const apiFetch = async <T>(
  path: string,
  options: ApiRequestOptions = {},
): Promise<T> => {
  const token = localStorage.getItem('token');
  const headers: Record<string, string> = {
    ...(options.body !== undefined
      ? { 'Content-Type': 'application/json' }
      : {}),
    ...options.headers,
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: options.method ?? 'GET',
    headers,
    body:
      options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });

  if (response.status === 401) {
    localStorage.removeItem('token');
    if (window.location.pathname !== SIGN_IN_PATH) {
      window.location.assign(SIGN_IN_PATH);
    }
  }

  if (!response.ok) {
    const body = (await response
      .json()
      .catch(() => null)) as ApiErrorBody | null;
    throw new ApiError(
      response.status,
      body?.error ?? `Response Status: ${response.status}`,
    );
  }

  return (await response.json()) as T;
};
