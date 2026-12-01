import Icon from './Icon.jsx';

export default function CompanyCard({ company }) {
  const active = /^действ(?:ует|ующ)/i.test(company.status.trim());
  const isEntrepreneur = company.ogrn.length === 15;

  return (
    <section className="company-card" aria-labelledby="company-name">
      <div className="company-heading">
        <div>
          <p className="eyebrow">{isEntrepreneur ? 'Предприниматель' : 'Организация'}</p>
          <h2 id="company-name">{company.name}</h2>
        </div>
        <p className={`status ${active ? 'status-ok' : 'status-off'}`}>
          <Icon name={active ? 'check' : 'info'} />{company.status}
        </p>
      </div>

      <dl className="requisites">
        <div>
          <dt>ИНН</dt>
          <dd className="mono-digits">{company.inn}</dd>
        </div>
        <div>
          <dt>{isEntrepreneur ? 'ОГРНИП' : 'ОГРН'}</dt>
          <dd className="mono-digits">{company.ogrn}</dd>
        </div>
        {company.legalAddress && (
          <div className="requisites-address">
            <dt>{isEntrepreneur ? 'Населённый пункт' : 'Юридический адрес'}</dt>
            <dd>{company.legalAddress}</dd>
          </div>
        )}
      </dl>
    </section>
  );
}
