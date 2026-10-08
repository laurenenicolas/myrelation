'use client';

type Props = {
  /** Petit libellé au-dessus (« Tu préfères… », « Qui de nous deux… »). */
  prefix?: string;
  text: string;
  sub?: string;
  size?: 'sm' | 'md' | 'lg';
  /** Change à chaque carte pour rejouer l'animation d'entrée. */
  animKey?: string | number;
  children?: React.ReactNode;
};

/** Grande carte centrée, texte 22 à 30 px, animation d'entrée. */
export function QuestionCard({ prefix, text, sub, size = 'md', animKey, children }: Props) {
  const cls = size === 'lg' ? ' jx-qcard-text-lg' : size === 'sm' ? ' jx-qcard-text-sm' : '';
  return (
    <div className="jx-qcard" key={animKey}>
      {prefix ? <span className="jx-qcard-prefix">{prefix}</span> : null}
      <p className={`jx-qcard-text${cls}`}>{text}</p>
      {sub ? <p className="jx-qcard-sub">{sub}</p> : null}
      {children}
    </div>
  );
}

/** Bandeau « À toi, {prénom} » au-dessus d'une carte. */
export function Turn({ label, name }: { label: string; name: string }) {
  return (
    <span className="jx-turn">
      {label} <b>{name}</b>
    </span>
  );
}
