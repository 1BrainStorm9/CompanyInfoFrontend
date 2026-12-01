const REVENUE = '2110';
const NET_PROFIT = '2400';

export default function Finances({ status, data }) {
  if (status === 'none') return null;

  return (
    <section className="finances" aria-labelledby="finances-title">
      <h2 id="finances-title" className="section-title">Выручка по годам</h2>
      {status === 'loading' && <p className="note" role="status">Загружаем отчётность…</p>}
      {status === 'empty' && <p className="note">Бухгалтерская отчётность за доступные годы не найдена.</p>}
      {status === 'error' && <p className="error" role="status">Отчётность сейчас недоступна. Повторите поиск позже.</p>}
      {status === 'done' && <Report data={data} />}
    </section>
  );
}

function Report({ data }) {
  const pdfs = data['bo.nalog.ru']?.reportUrls ?? {};
  const rows = Object.entries(data.statements ?? {})
    .map(([year, lines]) => ({ year, revenue: lines[REVENUE] ?? null, profit: lines[NET_PROFIT] ?? null }))
    .filter((r) => r.revenue !== null || r.profit !== null)
    .sort((a, b) => Number(a.year) - Number(b.year));

  if (rows.length === 0) {
    return <p className="note">В отчётности нет строк выручки и прибыли.</p>;
  }

  const hasLoss = rows.some((r) => r.profit !== null && r.profit < 0);

  return (
    <>
      <div className="report-overview">
        <dl className="report-metric">
          <dt>Выручка за {rows.at(-1).year} год</dt>
          <dd>{money(rows.at(-1).revenue)}</dd>
        </dl>
        <div>
          <RevenueChart rows={rows} />
          {hasLoss && (
            <p className="legend">
              <span><span className="legend-swatch" />без указанного убытка</span>
              <span><span className="legend-swatch is-loss" />год с чистым убытком</span>
            </p>
          )}
        </div>
      </div>

      <table className="fin-table">
        <caption className="visually-hidden">Выручка и чистая прибыль по годам</caption>
        <thead>
          <tr>
            <th scope="col">Год</th>
            <th scope="col" className="right">Выручка</th>
            <th scope="col" className="right">Чистая прибыль</th>
            <th scope="col" className="right"><span className="visually-hidden">Отчёт ФНС</span></th>
          </tr>
        </thead>
        <tbody>
          {[...rows].reverse().map((r) => (
            <tr key={r.year}>
              <th scope="row">{r.year}</th>
              <td className="right">{money(r.revenue)}</td>
              <td className={`right${r.profit < 0 ? ' loss' : ''}`}>{money(r.profit)}</td>
              <td className="right">
                {pdfs[r.year] && (
                  <a href={pdfs[r.year]} target="_blank" rel="noreferrer" className="pdf-link">
                    PDF<span className="visually-hidden"> отчёта за {r.year} год</span>
                  </a>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}

function RevenueChart({ rows }) {
  const width = 640;
  const height = 170;
  const top = 8;
  const bottom = 28;
  const gap = 6;
  const max = Math.max(...rows.map((r) => Math.abs(r.revenue ?? 0)), 1);
  const barWidth = (width - gap * (rows.length - 1)) / rows.length;
  const latest = rows[rows.length - 1];

  return (
    <svg
      className="chart"
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label={`Выручка с ${rows[0].year} по ${latest.year} год, последняя: ${money(latest.revenue)}`}
    >
      <line className="chart-base" x1="0" x2={width} y1={height - bottom} y2={height - bottom} />
      {rows.map((r, i) => {
        const h = (Math.abs(r.revenue ?? 0) / max) * (height - top - bottom);
        const x = i * (barWidth + gap);
        const y = height - bottom - h;
        const isLatest = r === latest;
        return (
          <g key={r.year}>
            <rect
              className={`chart-bar${r.profit < 0 ? ' is-loss' : ''}${isLatest ? ' is-latest' : ''}`}
              x={x}
              y={y}
              width={barWidth}
              height={Math.max(h, 1)}
              rx="2"
            >
              <title>{`${r.year}: выручка ${money(r.revenue)}, прибыль ${money(r.profit)}`}</title>
            </rect>
            <text className={`chart-year${i % 2 === 1 && !isLatest ? ' is-alternate' : ''}`} x={x + barWidth / 2} y={height - 6} textAnchor="middle">
              {rows.length > 12 && i % 2 === 1 && !isLatest ? '' : r.year}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function money(value) {
  if (value === null) return 'Нет данных';
  const abs = Math.abs(value);
  const sign = value < 0 ? '−' : '';
  const fmt = (n, unit) => `${sign}${n.toLocaleString('ru-RU', { maximumFractionDigits: 1 })} ${unit}`;

  if (abs >= 1e9) return fmt(abs / 1e9, 'млрд ₽');
  if (abs >= 1e6) return fmt(abs / 1e6, 'млн ₽');
  if (abs >= 1e3) return fmt(abs / 1e3, 'тыс. ₽');
  return fmt(abs, '₽');
}
