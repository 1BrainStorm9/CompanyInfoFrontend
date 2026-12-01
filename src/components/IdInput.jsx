import { useState } from 'react';
import Icon from './Icon.jsx';

const KINDS = {
  10: { label: 'ИНН организации', isOrganization: true },
  12: { label: 'ИНН предпринимателя', isOrganization: false },
  13: { label: 'ОГРН', isOrganization: true },
  15: { label: 'ОГРНИП', isOrganization: false },
};

const MAX_DIGITS = 15;

export function identifierKind(id) {
  return KINDS[id.length] ?? null;
}

export default function IdInput({ value, onChange, onSubmit, busy, error }) {
  const [showValidation, setShowValidation] = useState(false);
  const kind = identifierKind(value);
  const message = error || (showValidation && !kind ? 'Введите ИНН из 10 или 12 цифр, ОГРН из 13 или ОГРНИП из 15.' : '');

  function submit(event) {
    event.preventDefault();
    if (busy) return;
    if (kind) {
      setShowValidation(false);
      onSubmit(value);
    } else {
      setShowValidation(true);
      event.currentTarget.elements.identifier.focus();
    }
  }

  return (
    <form className="id-form" onSubmit={submit} noValidate>
      <label className="search-label" htmlFor="identifier">ИНН, ОГРН или ОГРНИП</label>
      <div className="search-controls">
        <div className="search-field">
          <Icon name="search" />
          <input
            id="identifier"
            name="identifier"
            inputMode="numeric"
            autoComplete="off"
            required
            readOnly={busy}
            placeholder="Введите номер"
            value={value}
            onChange={(event) => onChange(event.target.value.replace(/\D/g, '').slice(0, MAX_DIGITS))}
            aria-invalid={message ? true : undefined}
            aria-describedby={message ? 'identifier-hint identifier-error' : 'identifier-hint'}
          />
        </div>
        <button type="submit" className="button" disabled={busy}>
          {busy ? 'Ищем…' : 'Найти'}
        </button>
      </div>
      <p id="identifier-hint" className="search-hint">
        {kind ? kind.label : 'ИНН: 10 или 12 цифр, ОГРН: 13, ОГРНИП: 15'}
      </p>
      {message && <p className="panel-error" id="identifier-error" role="alert"><Icon name="info" />{message}</p>}
    </form>
  );
}
