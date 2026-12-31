"use client";
export default function Erro({ retry }: { error: unknown; retry: () => void }) {
  return <main className="mx-auto max-w-xl px-4 py-24"><h1 className="text-5xl">Algo não funcionou</h1><p className="mt-4 text-lg">Não conseguimos carregar esta página agora. Tente de novo em instantes.</p><button onClick={retry} className="botao mt-8">Tentar de novo</button></main>;
}
