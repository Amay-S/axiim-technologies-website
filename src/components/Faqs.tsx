export function Faqs({ items }: { items: { q: string; a: string }[] }) {
  return (
    <div className="border-t border-line">
      {items.map((f) => (
        <details key={f.q} className="faq border-b border-line">
          <summary className="flex items-start justify-between gap-6 py-6">
            <h3 className="type-item">{f.q}</h3>
            <svg className="faq-sign mt-1.5 shrink-0" width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
              <path d="M8 0v16M0 8h16" stroke="currentColor" strokeWidth="2" />
            </svg>
          </summary>
          <p className="measure pb-7 text-muted">{f.a}</p>
        </details>
      ))}
    </div>
  );
}
