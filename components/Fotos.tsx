"use client";
import { useRef, useState } from "react";
import { enderecoIlustracao } from "@/lib/compartilhar";

async function reduzir(arquivo: File): Promise<Blob> {
  const url = URL.createObjectURL(arquivo);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const e = Math.min(1, 1400 / Math.max(img.naturalWidth, img.naturalHeight));
    const c = document.createElement("canvas");
    c.width = Math.round(img.naturalWidth * e); c.height = Math.round(img.naturalHeight * e);
    const x = c.getContext("2d")!;
    x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height);
    x.drawImage(img, 0, 0, c.width, c.height);
    return await new Promise((ok, erro) => c.toBlob((b) => (b ? ok(b) : erro(new Error())), "image/jpeg", 0.85));
  } finally { URL.revokeObjectURL(url); }
}

export function Fotos({ iniciais, ilustracao }: { iniciais: string[]; ilustracao?: string }) {
  const [fotos, setFotos] = useState(iniciais);
  const [provisoria, setProvisoria] = useState(Boolean(ilustracao));
  const [msg, setMsg] = useState("");
  const [enviando, setEnviando] = useState(false);
  const entrada = useRef<HTMLInputElement>(null);
  async function enviar(l: FileList | null) {
    const arquivos = [...(l ?? [])].slice(0, 8 - fotos.length);
    if (!arquivos.length) return;
    setEnviando(true); setMsg("Enviando foto…");
    let erro = "";
    for (const a of arquivos) {
      try {
        const r = await fetch("/admin/imagem", { method: "POST", body: await reduzir(a), headers: { "Content-Type": "image/jpeg" } });
        const j = await r.json();
        if (r.ok) setFotos((f) => [...f, j.id]); else erro = j.erro;
      } catch { erro = `Não foi possível usar ${a.name}. Tente uma foto JPG ou PNG.`; }
    }
    setMsg(erro || "Foto adicionada. Salve o produto para confirmar."); setEnviando(false);
    if (entrada.current) entrada.current.value = "";
  }
  return (
    <fieldset>
      <legend className="rotulo">Fotos</legend>
      <p className="text-sm text-cafe-claro">Até 8. A primeira é a capa.</p>
      {ilustracao && !provisoria && <input type="hidden" name="sem_ilustracao" value="1" />}
      {ilustracao && provisoria && !fotos.length && (
        <div className="mt-2 flex items-center gap-4">
          <img src={enderecoIlustracao(ilustracao)} alt="Imagem provisória" className="h-28 w-28 shrink-0 rounded-2xl object-cover" />
          <div className="text-sm"><p>Imagem provisória. Ela sai da loja quando você adicionar uma foto sua.</p>
            <button type="button" className="link min-h-11" onClick={() => { setProvisoria(false); setMsg("Imagem provisória removida. Salve o produto para confirmar."); }}>Remover imagem provisória</button></div>
        </div>
      )}
      <ul className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {fotos.map((id, i) => (
          <li key={id}>
            <input type="hidden" name="imagens" value={id} />
            <img src={`/imagem/${id}`} alt={i ? `Foto ${i + 1}` : "Foto de capa"} className="aspect-square w-full rounded-2xl object-cover" />
            <div className="flex flex-wrap justify-between text-sm">
              {i > 0 ? <button type="button" className="link min-h-11 px-1" onClick={() => setFotos((f) => [id, ...f.filter((x) => x !== id)])}>Usar na capa</button> : <span className="inline-flex min-h-11 items-center px-1 font-semibold">Capa</span>}
              <button type="button" className="link min-h-11 px-1" onClick={() => setFotos((f) => f.filter((x) => x !== id))} aria-label={`Remover foto ${i + 1}`}>Remover</button>
            </div>
          </li>
        ))}
      </ul>
      {fotos.length < 8 && <label className={`botao-leve mt-3 cursor-pointer focus-within:outline-3 ${enviando ? "opacity-50" : ""}`}>Adicionar fotos<input ref={entrada} type="file" accept="image/*" multiple disabled={enviando} className="sr-only" onChange={(e) => enviar(e.target.files)} /></label>}
      <p role="status" className="mt-2 min-h-6 text-sm font-semibold">{msg}</p>
    </fieldset>
  );
}
