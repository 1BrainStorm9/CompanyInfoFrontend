const TOKEN_KEY = 'sverka.token';
const EMAIL_KEY = 'sverka.email';

export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export const session = {
  get() {
    try {
      const token = localStorage.getItem(TOKEN_KEY);
      return token ? { token, email: localStorage.getItem(EMAIL_KEY) ?? '' } : null;
    } catch {
      return null;
    }
  },
  save(token, email) {
    try {
      localStorage.setItem(TOKEN_KEY, token);
      localStorage.setItem(EMAIL_KEY, email);
    } catch {
      /* в приватном режиме продолжаем без сохранения */
    }
  },
  clear() {
    try {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(EMAIL_KEY);
    } catch {
      /* ничего */
    }
  },
};

async function request(path, { method = 'GET', body, token } = {}) {
  const headers = { Accept: 'application/json' };
  if (body) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  let response;
  try {
    response = await fetch(path, { method, headers, body: body ? JSON.stringify(body) : undefined });
  } catch {
    throw new ApiError(0, 'Сервер не отвечает. Проверьте, что бэкенд запущен на порту 8080.');
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new ApiError(response.status, data.error ?? `Ошибка ${response.status}`);
  }
  return data;
}

export const api = {
  register: (email, password) => request('/auth/register', { method: 'POST', body: { email, password } }),
  login: (email, password) => request('/auth/login', { method: 'POST', body: { email, password } }),
  company: (id, token) => request(`/companies/${id}`, { token }),
  finances: (id, token) => request(`/finances/${id}`, { token }),
};
