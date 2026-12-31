"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const ITENS = [["/admin", "Pedidos"], ["/admin/produtos", "Produtos"], ["/admin/categorias", "Categorias"], ["/admin/whatsapp", "WhatsApp"], ["/admin/ajustes", "Ajustes"]];
export function Menu() {
  const p = usePathname();
  return (
    <nav aria-label="Painel" className="fixed inset-x-0 bottom-0 z-40 border-t border-linha bg-white pb-[env(safe-area-inset-bottom)] md:static md:border-0 md:bg-transparent md:pb-0">
      <ul className="grid grid-cols-5 md:flex md:gap-2">
        {ITENS.map(([href, nome]) => {
          const ativo = href === "/admin" ? p === href || p.startsWith("/admin/pedidos") : p.startsWith(href);
          return <li key={href}><Link href={href} aria-current={ativo ? "page" : undefined} className={`flex min-h-14 items-center justify-center border-t-4 px-0.5 text-[0.7rem] font-semibold min-[380px]:text-xs md:min-h-11 md:rounded-full md:border-0 md:px-4 md:text-base ${ativo ? "border-rosa-forte text-rosa-forte md:bg-rosa-forte md:text-white" : "border-transparent hover:underline"}`}>{nome}</Link></li>;
        })}
      </ul>
    </nav>
  );
}
