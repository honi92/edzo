import Page from './Page'
import PageHero from './PageHero'

export default function LegalPage({ eyebrow, title, updated, children }) {
  return (
    <Page>
      <PageHero eyebrow={eyebrow} title={title} />
      <section className="section">
        <div className="container legal">
          {updated && <p className="legal-updated">Hatályos: {updated}</p>}
          {children}
        </div>
      </section>
    </Page>
  )
}

// Ki nem töltött adat jelölése.
export const Todo = ({ children = 'kitöltendő' }) => <mark className="todo">[{children}]</mark>
