import Reveal from './Reveal'

const isPrice = (c) => /Ft|INGYENES|%|az árban/.test(c)

export default function PriceTable({ title, sub, cols, rows }) {
  return (
    <Reveal className={`price-table ${cols.length >= 5 ? 'wide' : ''}`}>
      <div className="price-table-head">
        <h4>{title}</h4>
        {sub && <span>{sub}</span>}
      </div>
      <div className="price-table-scroll">
        <table>
          <thead>
            <tr>{cols.map((c) => <th key={c}>{c}</th>)}</tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r[0]}>
                {r.map((c, i) => (
                  <td key={i} data-label={cols[i]} className={i > 0 && isPrice(c) ? 'price-cell' : undefined}>{c}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Reveal>
  )
}
