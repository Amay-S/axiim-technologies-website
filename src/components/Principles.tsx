import { principles } from "@content/site";

export function PrincipleList({ className = "" }: { className?: string }) {
  return (
    <ul className={className}>
      {principles.map((p) => (
        <li key={p.title} className="border-t border-line py-7">
          <h3 className="type-sub">{p.title}</h3>
          <p className="measure mt-2 text-muted">{p.body}</p>
        </li>
      ))}
    </ul>
  );
}
