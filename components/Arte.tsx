/** Espuma escorrendo: a assinatura visual da loja, usada na divisa entre seções. */
export function Espuma({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 1200 90" preserveAspectRatio="none" aria-hidden className={`-mt-px block h-12 w-full sm:h-20 ${className}`}>
      <path fill="currentColor" d="M0 0h1200v28c-28 0-30 26-58 26s-28-20-56-20-30 48-62 48-30-52-60-52-34 22-64 22-32-26-62-26-26 60-60 60-30-54-62-54-34 26-66 26-32-30-62-30-28 40-60 40-32-34-62-34-32 18-62 18-30-24-60-24-28 56-62 56-32-60-62-60-34 26-66 26-30-20-46-20s-54-6-108-6z" />
    </svg>
  );
}

/** Caneca esmaltada com creme de café. */
export function Caneca({ className = "", vapor = false }: { className?: string; vapor?: boolean }) {
  const pintas = [[92, 210, 3], [118, 262, 2], [150, 226, 2.5], [181, 288, 3], [214, 218, 2], [238, 262, 3], [130, 312, 2.5], [206, 326, 2], [96, 290, 2], [252, 304, 2], [168, 252, 1.8], [228, 190, 2], [108, 184, 2], [186, 194, 2.4]];
  return (
    <svg viewBox="0 0 380 400" aria-hidden className={className}>
      {vapor && (
        <g className="vapor" fill="none" stroke="#f6e6d0" strokeWidth="7" strokeLinecap="round">
          <path d="M130 78c-18-22 18-34 0-62" /><path d="M178 58c-18-20 18-30 0-54" /><path d="M224 78c-18-22 18-34 0-62" />
        </g>
      )}
      <ellipse cx="180" cy="374" rx="138" ry="16" fill="#000" opacity=".22" />
      <path d="M276 196c74-14 84 104-8 108" fill="none" stroke="#1d3f94" strokeWidth="26" strokeLinecap="round" />
      <path d="M276 196c74-14 84 104-8 108" fill="none" stroke="#f7f9f8" strokeWidth="14" strokeLinecap="round" />
      <path d="M70 150h220v164c0 34-22 56-56 56H126c-34 0-56-22-56-56z" fill="#f7f9f8" />
      <path d="M252 150h38v164c0 34-22 56-56 56h-20c28-10 38-30 38-58z" fill="#d9e0e4" />
      {pintas.map(([x, y, r]) => <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill="#1d3f94" opacity=".75" />)}
      <path d="M66 150c-6-34 26-36 34-46 8-24 34-30 50-20 14-24 54-20 58 6 26-6 44 10 42 26 28 2 46 14 44 34z" fill="#f6e6d0" />
      <path d="M100 138c18-20 40-4 58-18s40-14 50 2 34 4 46 16" fill="none" stroke="#d2935a" strokeWidth="9" strokeLinecap="round" />
      <path d="M150 104c12-12 32-12 40 0" fill="none" stroke="#d2935a" strokeWidth="7" strokeLinecap="round" opacity=".7" />
      <path d="M96 156h36v22a13 13 0 0 1-26 0c0-8-10-6-10-14z" fill="#f6e6d0" /><path d="M200 156h30v44a11 11 0 0 1-22 0v-26c0-8-8-8-8-14z" fill="#f6e6d0" />
      <rect x="58" y="144" width="244" height="16" rx="8" fill="#1d3f94" />
    </svg>
  );
}

export function Foto({ id, alt, className = "", prioridade = false }: { id?: string; alt: string; className?: string; prioridade?: boolean }) {
  if (id) return <img src={`/imagem/${id}`} alt={alt} loading={prioridade ? "eager" : "lazy"} fetchPriority={prioridade ? "high" : undefined} className={`object-cover ${className}`} />;
  return (
    <span role="img" aria-label={`${alt} (sem foto)`} className={`flex items-center justify-center bg-[#d5dff3] ${className}`}>
      <Caneca className="h-3/5 w-3/5" />
    </span>
  );
}
