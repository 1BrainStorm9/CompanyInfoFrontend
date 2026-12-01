import { useState } from 'react';
import { api } from '../api.js';
import Icon from './Icon.jsx';

const MESSAGES = {
  'Invalid credentials': 'Неверная почта или пароль.',
  'Email is already registered': 'Эта почта уже зарегистрирована.',
  'Invalid email': 'Проверьте адрес почты.',
  'Password must be at least 8 characters': 'Введите пароль от 8 символов.',
};

export default function AuthPanel({ onSignedIn, notice }) {
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const isLogin = mode === 'login';

  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    setError('');
    setBusy(true);

    try {
      if (!isLogin) await api.register(email, password);
      const { token } = await api.login(email, password);
      onSignedIn(token, email.trim().toLowerCase());
    } catch (e) {
      setError(MESSAGES[e.message] ?? e.message);
    } finally {
      setBusy(false);
    }
  }

  function switchMode() {
    setMode(isLogin ? 'register' : 'login');
    setPassword('');
    setShowPassword(false);
    setError('');
  }

  return (
    <section className="auth-panel" aria-labelledby="auth-title">
      <h1 id="auth-title">{isLogin ? 'Войти в Сверку' : 'Создать аккаунт'}</h1>
      <p className="auth-sub">
        {isLogin ? 'Используйте почту, с которой создали аккаунт.' : 'Укажите почту и придумайте пароль от 8 символов.'}
      </p>

      {notice && <p className="panel-notice" role="status">{notice}</p>}

      <form className="auth-form" onSubmit={submit}>
        <label className="field">
          <span className="field-label">Почта</span>
          <input
            className="field-input"
            type="email"
            readOnly={busy}
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>

        <div className="field">
          <label htmlFor="auth-password">Пароль</label>
          <div className="password-field">
            <input
              className="field-input"
              id="auth-password"
              type={showPassword ? 'text' : 'password'}
              readOnly={busy}
              autoComplete={isLogin ? 'current-password' : 'new-password'}
              required
              minLength={isLogin ? undefined : 8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button
              type="button"
              className="password-toggle"
              aria-controls="auth-password"
              onClick={() => setShowPassword((shown) => !shown)}
            >
              {showPassword ? 'Скрыть' : 'Показать'}<span className="visually-hidden"> пароль</span>
            </button>
          </div>
        </div>

        {error && <p className="panel-error" role="alert"><Icon name="info" />{error}</p>}

        <button type="submit" className="button" disabled={busy}>
          {busy ? 'Подождите…' : isLogin ? 'Войти' : 'Зарегистрироваться'}
        </button>
      </form>
      <div className="auth-account-switch">
        <span>{isLogin ? 'Впервые в Сверке?' : 'Уже есть аккаунт?'}</span>
        <button type="button" className="text-button" disabled={busy} onClick={switchMode}>
          {isLogin ? 'Создать аккаунт' : 'Войти'}
        </button>
      </div>
    </section>
  );
}
