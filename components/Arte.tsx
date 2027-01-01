import Image from "next/image";
import { enderecoIlustracao } from "@/lib/compartilhar";

/** Espuma escorrendo: a assinatura visual da loja, usada na divisa entre seções. */
export function Espuma({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 1200 90" preserveAspectRatio="none" aria-hidden className={`-mt-px block h-12 w-full sm:h-20 ${className}`}>
      <path fill="currentColor" d="M0 0h1200v28c-28 0-30 26-58 26s-28-20-56-20-30 48-62 48-30-52-60-52-34 22-64 22-32-26-62-26-26 60-60 60-30-54-62-54-34 26-66 26-32-30-62-30-28 40-60 40-32-34-62-34-32 18-62 18-30-24-60-24-28 56-62 56-32-60-62-60-34 26-66 26-30-20-46-20s-54-6-108-6z" />
    </svg>
  );
}

/** A xícara sorridente da logo, redesenhada em vetor para ficar nítida em qualquer tamanho. */
export function Xicara({ className = "", completa = false }: { className?: string; completa?: boolean }) {
  const coracao = "M0 8C-4-8-28-6-24 14-21 28-6 34 0 44 6 34 21 28 24 14 28-6 4-8 0 8z";
  return (
    <svg viewBox="0 0 440 400" aria-hidden className={className}>
      {completa && (
        <>
          <g className="vapor" fill="none" stroke="#fffdfa" strokeWidth="8" strokeLinecap="round">
            <path d="M160 108c-20-24 20-38 0-70" /><path d="M212 92c-20-24 20-38 0-70" /><path d="M264 108c-20-24 20-38 0-70" />
          </g>
          <g fill="#e8697d"><path transform="translate(62 62) rotate(-14) scale(1.25)" d={coracao} /><path transform="translate(116 22) rotate(12) scale(.7)" d={coracao} /><path transform="translate(26 134) rotate(-22) scale(.6)" d={coracao} /></g>
        </>
      )}
      <ellipse cx="212" cy="350" rx="190" ry="30" fill="#d9c9b4" /><ellipse cx="212" cy="342" rx="190" ry="30" fill="#fdf6ea" /><ellipse cx="212" cy="340" rx="112" ry="15" fill="#e9dcc9" />
      <path d="M340 184c78-22 88 92-24 96" fill="none" stroke="#e9dcc9" strokeWidth="24" strokeLinecap="round" />
      <path d="M340 180c78-22 88 92-24 96" fill="none" stroke="#fdf6ea" strokeWidth="18" strokeLinecap="round" />
      <path d="M66 150h292c0 104-42 188-108 188h-76C108 338 66 254 66 150z" fill="#fdf6ea" />
      <path d="M322 150h36c0 104-42 188-108 188h-34c66-8 106-88 106-188z" fill="#e9dcc9" />
      <ellipse cx="212" cy="150" rx="146" ry="30" fill="#fffdfa" /><ellipse cx="212" cy="153" rx="130" ry="22" fill="#5b3324" />
      <path d="M140 156c26-14 46 8 70-3s46-8 66 2" fill="none" stroke="#e7c79f" strokeWidth="7" strokeLinecap="round" />
      <g fill="none" stroke="#3b2219" strokeWidth="7" strokeLinecap="round"><path d="M138 232c8 12 26 12 34 0" /><path d="M242 232c8 12 26 12 34 0" /><path d="M186 250c8 20 34 20 42 0" /></g>
      <ellipse cx="130" cy="262" rx="19" ry="11" fill="#f3a9a9" /><ellipse cx="284" cy="262" rx="19" ry="11" fill="#f3a9a9" />
      {completa && <g><path d="M92 158C74 176 66 190 60 212" fill="none" stroke="#a98f7d" strokeWidth="3" /><path d="M44 212h32l10 14v44H34v-44z" fill="#fffdfa" stroke="#e0cfba" strokeWidth="2" /><path transform="translate(60 232) scale(.55)" d={coracao} fill="#e8697d" /></g>}
    </svg>
  );
}

/** Foto do produto; sem ela, a imagem provisória; sem as duas, a xícara. */
export function Foto({ id, ilustracao, alt, className = "", prioridade = false, tamanhos = "96px" }: { id?: string; ilustracao?: string; alt: string; className?: string; prioridade?: boolean; tamanhos?: string }) {
  const src = id ? `/imagem/${id}` : ilustracao ? enderecoIlustracao(ilustracao) : null;
  if (src) return <Image src={src} alt={alt} width={1400} height={1400} sizes={tamanhos} preload={prioridade} className={`object-cover ${className}`} />;
  return (
    <span role="img" aria-label={`${alt} (sem foto)`} className={`flex items-center justify-center bg-[#cfe4dd] ${className}`}>
      <Xicara className="h-3/5 w-3/5" />
    </span>
  );
}
