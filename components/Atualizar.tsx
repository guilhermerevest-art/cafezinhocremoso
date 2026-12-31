"use client";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** Recarrega os dados quando o cliente volta para a aba e a cada minuto com ela aberta. */
export function Atualizar() {
  const router = useRouter();
  useEffect(() => {
    const f = () => document.visibilityState === "visible" && router.refresh();
    const t = setInterval(f, 60_000);
    document.addEventListener("visibilitychange", f);
    return () => { clearInterval(t); document.removeEventListener("visibilitychange", f); };
  }, [router]);
  return null;
}
