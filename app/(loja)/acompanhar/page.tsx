"use client";
import { useActionState } from "react";
import { buscarPedido } from "../acoes";

export default function Acompanhar() {
  const [estado, acao, enviando] = useActionState(buscarPedido, {});
  return (
    <div className="mx-auto max-w-md px-4 pt-10">
      <title>Acompanhar pedido | Cafezinho Cremoso</title>
      <h1 className="text-4xl sm:text-5xl">Acompanhar pedido</h1>
      <p className="mt-3">Informe o número do pedido e o WhatsApp usado na compra.</p>
      <form action={acao} className="mt-6 space-y-4">
        <div><label htmlFor="numero" className="rotulo">Número do pedido</label><input id="numero" name="numero" inputMode="numeric" required className="campo" /></div>
        <div><label htmlFor="telefone" className="rotulo">WhatsApp com DDD</label><input id="telefone" name="telefone" type="tel" autoComplete="tel-national" required className="campo" /></div>
        {estado.erro && <p role="alert" className="erro">{estado.erro}</p>}
        <button className="botao w-full" disabled={enviando}>{enviando ? "Buscando…" : "Ver meu pedido"}</button>
      </form>
    </div>
  );
}
