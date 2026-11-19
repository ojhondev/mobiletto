"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Toaster } from "sonner";
import { Credito } from "@/components/site/Credito";
import {
  Briefcase,
  ExternalLink,
  FileText,
  FolderTree,
  Images,
  Inbox,
  LayoutDashboard,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  Magnet,
  Menu,
  Package,
  PanelsTopLeft,
  Shapes,
  UserCog,
  UserRound,
  X,
} from "lucide-react";
import { sair } from "@/app/painel/acoes";
import { PublicacaoProvider } from "./Publicacao";
import { Ajuda } from "./Ajuda";
import type { UsuarioSessao } from "@/lib/auth";
import { cn } from "@/lib/utils";

type Item = { href: string; label: string; icone: React.ElementType; badge?: number };

function grupos(u: UsuarioSessao, novas: number, leads: number): { titulo: string; itens: Item[] }[] {
  return [
    { titulo: "Visão geral", itens: [{ href: "/painel", label: "Painel", icone: LayoutDashboard }] },
    {
      titulo: "Conteúdo do site",
      itens: [
        { href: "/painel/paginas", label: "Páginas e textos", icone: PanelsTopLeft },
        { href: "/painel/produtos", label: "Produtos", icone: Package },
        { href: "/painel/categorias", label: "Categorias", icone: FolderTree },
        { href: "/painel/cases", label: "Cases", icone: FileText },
        { href: "/painel/segmentos", label: "Segmentos", icone: Shapes },
        { href: "/painel/vagas", label: "Vagas", icone: Briefcase },
        { href: "/painel/midia", label: "Biblioteca de mídia", icone: Images },
      ],
    },
    {
      titulo: "Contatos",
      itens: [
        { href: "/painel/leads", label: "Leads do popup", icone: Magnet, badge: leads },
        { href: "/painel/mensagens", label: "Mensagens", icone: Inbox, badge: novas },
      ],
    },
    { titulo: "Captação", itens: [{ href: "/painel/paginas/popup", label: "Popup de orçamento", icone: PanelsTopLeft }] },
    {
      titulo: "Sistema",
      itens: [
        ...(u.papel === "admin" ? [{ href: "/painel/usuarios", label: "Usuários e acessos", icone: UserCog }] : []),
        { href: "/painel/conta", label: "Minha conta", icone: UserRound },
      ],
    },
  ];
}

const RECOLHIDO = "mobiletto:painel-menu-recolhido";

const ativo = (pathname: string, href: string) => (href === "/painel" ? pathname === "/painel" : pathname.startsWith(href));

export function Shell({
  usuario,
  novas,
  leads,
  ultimaPublicacao,
  children,
}: {
  usuario: UsuarioSessao;
  novas: number;
  leads: number;
  ultimaPublicacao: string | null;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [aberto, setAberto] = useState(false);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- fecha o menu do celular ao navegar
  useEffect(() => setAberto(false), [pathname]);
  // menu lateral recolhível (só desktop); preferência lembrada no navegador
  const [recolhido, setRecolhido] = useState(false);
  useEffect(() => {
    try {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- preferência salva só existe no cliente
      setRecolhido(localStorage.getItem(RECOLHIDO) === "1");
    } catch {}
  }, []);
  const alternar = () =>
    setRecolhido((v) => {
      try {
        localStorage.setItem(RECOLHIDO, v ? "0" : "1");
      } catch {}
      return !v;
    });

  const menu = (compacto: boolean, desktop: boolean) => (
    <nav className="flex min-h-0 flex-1 flex-col">
      <div className={cn("flex h-16 shrink-0 items-center border-b border-[#e7e5e0]", compacto ? "justify-center px-2" : "justify-between px-5")}>
        {!compacto && (
          <Link href="/painel" className="flex items-center gap-2.5" aria-label="Painel Mobiletto">
            <Image src="/brand/mobiletto-wordmark-azul.png" alt="Mobiletto" width={1600} height={293} sizes="120px" className="h-[19px] w-auto" />
            <span className="rounded bg-[#e7edf4] px-1.5 py-0.5 text-[10.5px] font-semibold tracking-wide text-azul uppercase">Painel</span>
          </Link>
        )}
        {desktop ? (
          <button
            type="button"
            data-tour="recolher"
            onClick={alternar}
            className="grid size-9 place-items-center rounded-lg text-pedra hover:bg-[#efeeea] hover:text-tinta"
            aria-label={compacto ? "Expandir menu" : "Recolher menu"}
            title={compacto ? "Expandir menu" : "Recolher menu"}
          >
            {compacto ? <PanelLeftOpen className="size-[18px]" strokeWidth={1.7} /> : <PanelLeftClose className="size-[18px]" strokeWidth={1.7} />}
          </button>
        ) : (
          <button type="button" onClick={() => setAberto(false)} className="grid size-9 place-items-center rounded-lg hover:bg-[#efeeea]" aria-label="Fechar menu">
            <X className="size-5" />
          </button>
        )}
      </div>
      <div className={cn("min-h-0 flex-1 overflow-x-hidden overflow-y-auto py-4", compacto ? "px-2" : "px-3")}>
        {grupos(usuario, novas, leads).map((g) => (
          <div key={g.titulo} className={compacto ? "mb-3 border-b border-[#ecebe6] pb-3 last:border-0" : "mb-5"}>
            {!compacto && <p className="mb-1.5 px-3 text-[11px] font-semibold tracking-[0.12em] text-[#8c8a84] uppercase">{g.titulo}</p>}
            <ul className="grid gap-0.5">
              {g.itens.map(({ href, label, icone: Icone, badge }) => (
                <li key={href}>
                  <Link
                    href={href}
                    {...(desktop ? { "data-tour": href } : {})}
                    title={compacto ? label : undefined}
                    aria-label={compacto ? label : undefined}
                    className={cn(
                      "relative flex h-10 items-center gap-3 rounded-lg text-[14px] transition-colors",
                      compacto ? "justify-center px-0" : "px-3",
                      ativo(pathname, href) ? "bg-[#e7edf4] font-medium text-azul" : "text-[#3a3a3a] hover:bg-[#efeeea]",
                    )}
                  >
                    <Icone className="size-[18px] shrink-0" strokeWidth={1.7} />
                    {!compacto && <span className="flex-1">{label}</span>}
                    {!!badge && compacto && <span className="absolute top-1.5 right-2 size-2 rounded-full bg-azul ring-2 ring-[#fbfbf9]" />}
                    {!!badge && !compacto && <span className="grid h-5 min-w-5 place-items-center rounded-full bg-azul px-1.5 text-[11px] font-semibold text-white">{badge}</span>}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className={cn("shrink-0 border-t border-[#e7e5e0]", compacto ? "grid justify-items-center gap-1 p-2" : "p-3")}>
        {compacto ? (
          <a href="/" target="_blank" rel="noopener noreferrer" title="Ver o site" aria-label="Ver o site" className="grid size-10 place-items-center rounded-lg text-pedra hover:bg-[#efeeea]">
            <ExternalLink className="size-[18px]" strokeWidth={1.7} />
          </a>
        ) : (
        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="mb-2 flex h-10 items-center justify-between rounded-lg border border-[#e7e5e0] bg-white px-3 text-[14px] hover:border-azul/40"
        >
          Ver o site <ExternalLink className="size-4 text-pedra" />
        </a>
        )}
        <div className={cn("flex items-center rounded-lg py-2", compacto ? "flex-col gap-1 px-0" : "gap-3 px-2")}>
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-azul text-[13px] font-semibold text-white">
            {usuario.nome
              .split(" ")
              .map((p) => p[0])
              .slice(0, 2)
              .join("")
              .toUpperCase()}
          </span>
          {!compacto && <span className="min-w-0 flex-1 leading-tight">
            <span className="block truncate text-[13.5px] font-medium">{usuario.nome}</span>
            <span className="block truncate text-[12px] text-pedra">{usuario.papel === "admin" ? "Administrador" : "Editor"}</span>
          </span>}
          <form action={sair}>
            <button type="submit" className="grid size-9 place-items-center rounded-lg text-pedra hover:bg-[#efeeea] hover:text-tinta" title="Sair" aria-label="Sair">
              <LogOut className="size-[18px]" strokeWidth={1.7} />
            </button>
          </form>
        </div>
      </div>
    </nav>
  );

  return (
    <div className="painel min-h-svh bg-[#f6f6f3] text-tinta">
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 hidden flex-col border-r border-[#e7e5e0] bg-[#fbfbf9] transition-[width] duration-300 ease-out lg:flex",
          recolhido ? "w-[72px]" : "w-[264px]",
        )}
      >
        {menu(recolhido, true)}
      </aside>
      {aberto && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/30" onClick={() => setAberto(false)} />
          <aside className="absolute inset-y-0 left-0 flex w-[min(300px,86vw)] flex-col bg-[#fbfbf9] shadow-xl">{menu(false, false)}</aside>
        </div>
      )}
      <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-[#e7e5e0] bg-[#fbfbf9]/95 px-4 backdrop-blur lg:hidden">
        <button type="button" onClick={() => setAberto(true)} className="grid size-10 place-items-center rounded-lg hover:bg-[#efeeea]" aria-label="Abrir menu">
          <Menu className="size-5" />
        </button>
        <Image src="/brand/mobiletto-wordmark-azul.png" alt="Mobiletto" width={1600} height={293} sizes="110px" className="h-[17px] w-auto" />
        {novas + leads > 0 && (
          <Link href="/painel/mensagens" className="ml-auto flex items-center gap-1.5 rounded-full bg-azul px-3 py-1 text-[12px] font-medium text-white">
            <Inbox className="size-3.5" /> {novas + leads}
          </Link>
        )}
      </header>
      <main className={cn("transition-[padding] duration-300 ease-out", recolhido ? "lg:pl-[72px]" : "lg:pl-[264px]")}>
        <PublicacaoProvider ultima={ultimaPublicacao}>
          <div className="mx-auto w-full max-w-[1280px] px-4 py-7 md:px-8 md:py-10">{children}</div>
        </PublicacaoProvider>
        <footer className="mx-auto flex w-full max-w-[1280px] flex-wrap items-center justify-between gap-3 border-t border-[#e7e5e0] px-4 pt-6 pb-24 text-[13px] md:px-8">
          <span className="text-pedra">Painel Mobiletto · © {new Date().getFullYear()}</span>
          <Credito tema="claro" />
        </footer>
      </main>
      <Ajuda admin={usuario.papel === "admin"} />
      <Toaster position="bottom-center" richColors closeButton />
    </div>
  );
}
