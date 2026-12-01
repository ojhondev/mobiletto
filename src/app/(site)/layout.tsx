import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";
import { PopupOrcamento } from "@/components/site/PopupOrcamento";
import { RevealObserver } from "@/components/site/Reveal";
import { WhatsAppFlutuante } from "@/components/site/WhatsAppFlutuante";
import { getSecoes, segmentosPublicados } from "@/lib/cms/dados";

export default async function SiteLayout({ children }: LayoutProps<"/">) {
  const [{ aviso, "linha.hero": linha, popup, contato, catalogoInterativo: cat }, segs] = await Promise.all([
    getSecoes("aviso", "linha.hero", "popup", "contato", "catalogoInterativo"),
    segmentosPublicados(),
  ]);
  return (
    <>
      <Header
        aviso={aviso.texto ? aviso : null}
        segmentos={segs.map((s) => ({ slug: s.slug, nome: s.nome, resumo: s.resumo, imagem: s.imagem }))}
        linhaEspecial={linha.publicada ? linha.titulo : null}
        catalogoInterativo={cat.mostrar && cat.link ? { rotulo: cat.rotulo || "Catálogo Interativo", link: cat.link } : null}
      />
      <main>{children}</main>
      <Footer />
      <RevealObserver />
      {popup.ativo && <PopupOrcamento config={popup} />}
      {contato.botaoFlutuante && contato.whatsapp && (
        <WhatsAppFlutuante numero={contato.whatsapp} texto={contato.botaoTexto} boasVindas={contato.boasVindas} mensagem={contato.mensagemWhatsapp} />
      )}
    </>
  );
}
