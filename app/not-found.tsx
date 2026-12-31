import Link from "next/link";
export default function NaoEncontrado() {
  return <main className="mx-auto max-w-xl px-4 py-24"><h1 className="text-5xl">Página não encontrada</h1><p className="mt-4 text-lg">O endereço pode ter mudado ou o produto saiu da loja.</p><Link href="/" className="botao mt-8">Ir para a loja</Link></main>;
}
