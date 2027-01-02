/** The head of both pages: what it is, and the groups, in the same order and colours on each. `tabs` is [{ id, label, hex, href }]. */
export default function Head({ title, tabs, now }) {
  return (
    <header className="un-head">
      <h1>{title}</h1>
      <nav aria-label="Who to show">
        {tabs.map(({ id, label, hex, href }) => <a key={id ?? 'all'} href={href} aria-current={id === now ? 'page' : undefined} style={{ '--list': hex }}>{label}</a>)}
      </nav>
    </header>
  );
}
