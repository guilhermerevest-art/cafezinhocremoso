"use client";
import { useState } from "react";

export function Copiar({ texto, rotulo }: { texto: string; rotulo: string }) {
  const [msg, setMsg] = useState("");
  return (
    <>
      <button type="button" className="botao w-full" onClick={() => navigator.clipboard.writeText(texto).then(() => setMsg("Código copiado. Cole no app do seu banco."), () => setMsg("Não foi possível copiar. Selecione o código e copie manualmente."))}>{rotulo}</button>
      <p role="status" className="mt-2 min-h-6 text-sm font-semibold">{msg}</p>
    </>
  );
}
