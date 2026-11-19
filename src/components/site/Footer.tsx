import Image from "next/image";
import Link from "next/link";
import { getSecao, linkWhatsapp, segmentosPublicados } from "@/lib/cms/dados";
import { Credito } from "./Credito";

export async function Footer() {
  const [contato, segs] = await Promise.all([getSecao("contato"), segmentosPublicados()]);
  const colunas = [
    {
      titulo: "Empresa",
      links: [
        { href: "/sobre-nos", label: "Sobre nós" },
        { href: "/cases", label: "Cases" },
        { href: "/trabalhe-conosco", label: "Trabalhe conosco" },
        { href: "/politica-de-privacidade", label: "Privacidade" },
      ],
    },
    { titulo: "Soluções", links: segs.map((s) => ({ href: `/cases?segmento=${s.slug}`, label: s.nome })) },
    {
      titulo: "Contato",
      links: [
        { href: "/fale-conosco", label: "Fale conosco" },
        { href: "/fale-conosco?assunto=orcamento", label: "Solicitar orçamento" },
        { href: "/catalogo", label: "Catálogo" },
        { href: linkWhatsapp(contato.whatsapp, contato.mensagemWhatsapp), label: "WhatsApp", externo: true },
      ],
    },
  ];

  return (
    <footer className="bg-azul text-marfim">
      <div className="shell grid gap-12 pt-20 pb-14 md:grid-cols-[1fr_auto]">
        <div className="grid grid-cols-2 gap-x-10 gap-y-10 sm:grid-cols-3 md:flex md:gap-16">
          {colunas.map((c) => (
            <div key={c.titulo}>
              <p className="text-[22px] leading-none text-white">{c.titulo}</p>
              <ul className="mt-5 grid gap-2.5">
                {c.links.map((l) => (
                  <li key={l.label}>
                    {"externo" in l && l.externo ? (
                      <a href={l.href} target="_blank" rel="noopener noreferrer" className="text-[14px] text-marfim/80 transition-colors hover:text-white">
                        {l.label}
                      </a>
                    ) : (
                      <Link href={l.href} className="text-[14px] text-marfim/80 transition-colors hover:text-white">
                        {l.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div className="col-span-2 sm:col-span-3 md:col-span-1 md:max-w-[240px]">
            <p className="text-[22px] leading-none text-white">Atendimento</p>
            <div className="mt-5 grid gap-2.5 text-[14px]">
              <a href={`mailto:${contato.email}`} className="text-marfim/90 transition-colors hover:text-white">
                {contato.email}
              </a>
              <span>{contato.telefone}</span>
              <span className="text-marfim/60">{contato.horario}</span>
              {contato.regiao && <span className="text-marfim/60">{contato.regiao}</span>}
            </div>
          </div>
        </div>
        <Image src="/brand/mobiletto-simbolo-marfim.png" alt="" width={800} height={875} sizes="160px" className="h-[150px] w-auto md:h-[168px]" />
      </div>
      <div className="shell">
        <div className="flex flex-col gap-4 border-t border-white/15 pt-6 pb-24 text-[13px] text-marfim/75 lg:flex-row lg:items-center lg:justify-between">
          <span>Mobiletto © 2026 — Todos os direitos reservados</span>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <a href={contato.instagram} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-white">
              Instagram
            </a>
            <a href={contato.linkedin} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-white">
              LinkedIn
            </a>
            <Link href="/politica-de-privacidade" className="transition-colors hover:text-white">
              Política de privacidade
            </Link>
            <Link href="/painel" className="transition-colors hover:text-white">
              Painel administrativo
            </Link>
            <Credito />
          </div>
        </div>
      </div>
    </footer>
  );
}
