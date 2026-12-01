import { useRef, useState } from 'react';
import { api, session, ApiError } from './api.js';
import AuthPanel from './components/AuthPanel.jsx';
import IdInput, { identifierKind } from './components/IdInput.jsx';
import CompanyCard from './components/CompanyCard.jsx';
import Finances from './components/Finances.jsx';
import Icon from './components/Icon.jsx';

function Header({ email, onSignOut }) {
  return (
    <header className="site-header">
      <div className="site-header-inner">
        <span className="brand">Сверка</span>
        <div className="account">
          <span className="account-email">{email}</span>
          <button type="button" className="sign-out" onClick={onSignOut}>Выйти</button>
        </div>
      </div>
    </header>
  );
}

function Illustration() {
  return (
    <div className="illustration" aria-hidden="true">
      <div className="illustration-grid" />
      <div className="illustration-orbit" />
      <div className="illustration-sheet illustration-sheet-back" />
      <div className="illustration-sheet illustration-sheet-front">
        <span className="illustration-file"><Icon name="doc" /></span>
        <span className="illustration-line" />
        <span className="illustration-line illustration-line-short" />
        <span className="illustration-bars"><i /><i /><i /><i /><i /></span>
      </div>
      <span className="illustration-check"><Icon name="check" /></span>
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState(() => session.get());
  const [notice, setNotice] = useState('');
  const [query, setQuery] = useState('');
  const [state, setState] = useState({ status: 'idle' });
  const searchVersion = useRef(0);

  function signIn(token, email) {
    session.save(token, email);
    setUser({ token, email });
    setNotice('');
  }

  function signOut(message = '') {
    searchVersion.current += 1;
    session.clear();
    setUser(null);
    setQuery('');
    setState({ status: 'idle' });
    setNotice(message);
  }

  async function search(id) {
    const version = ++searchVersion.current;
    const kind = identifierKind(id);
    setState({ status: 'loading', id });

    try {
      const company = await api.company(id, user.token);
      if (searchVersion.current !== version) return;
      setState({ status: 'done', id, company, finances: null, financesStatus: kind.isOrganization ? 'loading' : 'none' });

      if (kind.isOrganization) {
        let finances;
        let financesStatus = 'done';
        try {
          finances = await api.finances(id, user.token);
        } catch (error) {
          financesStatus = error.status === 404 ? 'empty' : 'error';
        }
        if (searchVersion.current === version) {
          setState((current) => ({ ...current, finances, financesStatus }));
        }
      }
    } catch (error) {
      if (searchVersion.current !== version) return;
      if (error instanceof ApiError && error.status === 401) {
        signOut('Сессия закончилась. Войдите снова.');
        return;
      }
      setState({ status: 'error', id, message: describe(error) });
    }
  }

  return (
    <>
      {user && <Header email={user.email} onSignOut={() => signOut()} />}
      {user ? (
        <main className="main">
          <section className="lookup" aria-labelledby="lookup-title">
            <div className="lookup-body">
              <h1 id="lookup-title">Проверка контрагента</h1>
              <p className="lookup-description">Сведения об организациях и ИП из государственных реестров.</p>
              <IdInput
                value={query}
                onChange={setQuery}
                onSubmit={search}
                busy={state.status === 'loading'}
                error={state.status === 'error' && state.id === query ? state.message : ''}
              />
            </div>
            <div className={`illustration-panel${state.status === 'done' ? ' illustration-panel-with-result' : ''}`}>
              <Illustration />
            </div>
          </section>

          <div className="results">
            <p className="visually-hidden" role="status">
              {state.status === 'loading' ? 'Ищем контрагента.' : state.status === 'done' ? `Найден контрагент: ${state.company.name}.` : ''}
            </p>
            {state.status === 'done' && (
              <article className="certificate" key={state.id} aria-label="Сведения о контрагенте">
                <CompanyCard company={state.company} />
                <Finances status={state.financesStatus} data={state.finances} />
              </article>
            )}
          </div>
        </main>
      ) : (
        <main className="auth-page">
          <div className="main auth-layout">
            <AuthPanel onSignedIn={signIn} notice={notice} />
            <div className="illustration-panel auth-illustration">
              <Illustration />
              <div className="auth-illustration-copy">
                <p className="auth-illustration-title">Реквизиты и отчётность в одном месте</p>
                <p>Сверяйте статус, адрес и финансовые данные контрагентов по ИНН или ОГРН.</p>
              </div>
            </div>
          </div>
        </main>
      )}
    </>
  );
}

function describe(error) {
  if (!(error instanceof ApiError)) return 'Запрос не выполнен. Повторите попытку.';
  if (error.status === 404) return 'По этому номеру записей нет. Проверьте цифры.';
  if (error.status === 400) return 'Номер не прошёл проверку контрольной суммы.';
  if (error.status === 502) return 'Источник данных недоступен. Повторите через минуту.';
  return error.message;
}
