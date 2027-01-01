import { paraScript } from "@/lib/seo";
export function DadosEstruturados({ dados }: { dados: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: paraScript(dados) }} />;
}
