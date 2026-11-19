"use client";

import Link from "next/link";
import { useCallback, useEffect, useLayoutEffect, useState } from "react";
import { ArrowLeft, ArrowRight, ChevronDown, CircleHelp, Compass, X } from "lucide-react";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { MODULOS, passosTour } from "@/lib/ajuda";
import { cn } from "@/lib/utils";

const TOUR_VISTO = "mobiletto:painel-tour-visto";

/** Botão AJUDA fixo + barra lateral com cada módulo + tour guiado (abre sozinho na 1ª visita). */
export function Ajuda({ admin }: { admin: boolean }) {
  const [aberta, setAberta] = useState(false);
  const [tour, setTour] = useState(false);
  const [expandido, setExpandido] = useState<string | null>(null);

  useEffect(() => {
    try {
      if (!localStorage.getItem(TOUR_VISTO)) {
        const t = setTimeout(() => setTour(true), 700);
        return () => clearTimeout(t);
      }
    } catch {}
  }, []);

  const fecharTour = useCallback(() => {
    setTour(false);
    try {
      localStorage.setItem(TOUR_VISTO, "1");
    } catch {}
  }, []);

  return (
    <>
      <button
        type="button"
        data-tour="ajuda"
        onClick={() => setAberta(true)}
        className="fixed right-5 bottom-5 z-40 inline-flex h-11 items-center gap-2 rounded-full bg-azul pr-5 pl-4 text-[13px] font-semibold tracking-[0.06em] text-white uppercase shadow-[0_10px_30px_-10px_rgba(29,52,75,.7)] transition-transform hover:-translate-y-0.5"
      >
        <CircleHelp className="size-[18px]" strokeWidth={1.9} /> Ajuda
      </button>

      <Sheet open={aberta} onOpenChange={setAberta}>
        <SheetContent side="right" className="painel w-full gap-0 bg-[#fbfbf9] p-0 sm:max-w-[420px]">
          <SheetHeader className="border-b border-[#e7e5e0] p-5 pr-12">
            <SheetTitle className="text-[18px] font-semibold text-tinta">Central de ajuda</SheetTitle>
            <SheetDescription className="text-[13.5px] leading-snug text-pedra">
              O que cada módulo do painel faz e como usar. Toque em um módulo para ver as dicas.
            </SheetDescription>
            <button
              type="button"
              onClick={() => {
                setAberta(false);
                setTimeout(() => setTour(true), 250);
              }}
              className="mt-3 inline-flex h-10 w-fit items-center gap-2 rounded-lg bg-azul px-4 text-[14px] font-medium text-white hover:bg-azul/90"
            >
              <Compass className="size-4" /> Fazer o tour guiado
            </button>
          </SheetHeader>

          <div className="min-h-0 flex-1 overflow-y-auto p-3">
            <div className="mb-2 rounded-lg border border-[#e7e5e0] bg-white p-4">
              <p className="text-[14px] font-semibold text-tinta">Como funciona a publicação</p>
              <p className="mt-1 text-[13.5px] leading-snug text-pedra">
                Edite o que quiser e clique em <strong className="text-tinta">Salvar e publicar</strong> (no topo de todas as telas). O que estiver aberto é
                salvo e o site no ar é atualizado na hora.
              </p>
            </div>
            <ul className="grid gap-1">
              {MODULOS.filter((m) => admin || !m.admin).map((m) => {
                const on = expandido === m.alvo;
                return (
                  <li key={m.alvo} className={cn("rounded-lg border bg-white", on ? "border-azul/30" : "border-transparent")}>
                    <button
                      type="button"
                      onClick={() => setExpandido(on ? null : m.alvo)}
                      aria-expanded={on}
                      className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-left hover:bg-[#f3f2ee]"
                    >
                      <span className="flex-1">
                        <span className="block text-[14px] font-medium text-tinta">{m.titulo}</span>
                        {!on && <span className="mt-0.5 line-clamp-2 text-[12.5px] text-pedra">{m.resumo}</span>}
                      </span>
                      <ChevronDown className={cn("size-4 shrink-0 text-pedra transition-transform", on && "rotate-180")} />
                    </button>
                    {on && (
                      <div className="px-4 pb-4 text-[13.5px] leading-snug text-pedra">
                        <p>{m.resumo}</p>
                        {m.dicas.length > 0 && (
                          <ul className="mt-3 grid gap-1.5">
                            {m.dicas.map((d) => (
                              <li key={d} className="flex gap-2">
                                <span className="mt-[7px] size-1.5 shrink-0 rounded-full bg-azul" />
                                {d}
                              </li>
                            ))}
                          </ul>
                        )}
                        {m.href && (
                          <Link
                            href={m.href}
                            onClick={() => setAberta(false)}
                            className="mt-4 inline-flex items-center gap-1.5 text-[13.5px] font-medium text-azul hover:underline"
                          >
                            Abrir {m.titulo.split(" (")[0]} <ArrowRight className="size-3.5" />
                          </Link>
                        )}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        </SheetContent>
      </Sheet>

      {tour && <Tour admin={admin} onFechar={fecharTour} />}
    </>
  );
}

type Caixa = { top: number; left: number; width: number; height: number };

/** Tour: escurece a tela, recorta o elemento do passo e mostra o cartão ao lado. */
function Tour({ admin, onFechar }: { admin: boolean; onFechar: () => void }) {
  const passos = passosTour(admin);
  const [i, setI] = useState(0);
  const [caixa, setCaixa] = useState<Caixa | null>(null);
  const [vw, setVw] = useState(0);
  const passo = passos[i];
  const ultimo = i === passos.length - 1;

  const medir = useCallback(() => {
    setVw(window.innerWidth);
    const el = passo.alvo ? document.querySelector<HTMLElement>(`[data-tour="${passo.alvo}"]`) : null;
    const r = el?.getBoundingClientRect();
    // elemento escondido (ex.: menu lateral no celular) → cartão centralizado
    setCaixa(r && r.width > 0 && r.height > 0 ? { top: r.top, left: r.left, width: r.width, height: r.height } : null);
  }, [passo.alvo]);

  useLayoutEffect(() => {
    const el = passo.alvo ? document.querySelector<HTMLElement>(`[data-tour="${passo.alvo}"]`) : null;
    el?.scrollIntoView({ block: "nearest" });
    // eslint-disable-next-line react-hooks/set-state-in-effect -- mede o elemento do DOM a cada passo
    medir();
  }, [medir, passo.alvo]);

  useEffect(() => {
    window.addEventListener("resize", medir);
    window.addEventListener("scroll", medir, true);
    const tecla = (e: KeyboardEvent) => {
      if (e.key === "Escape") onFechar();
      if (e.key === "ArrowRight") setI((v) => Math.min(passos.length - 1, v + 1));
      if (e.key === "ArrowLeft") setI((v) => Math.max(0, v - 1));
    };
    window.addEventListener("keydown", tecla);
    return () => {
      window.removeEventListener("resize", medir);
      window.removeEventListener("scroll", medir, true);
      window.removeEventListener("keydown", tecla);
    };
  }, [medir, onFechar, passos.length]);

  const P = 6; // folga do recorte
  const larguraCartao = Math.min(340, vw - 32);
  let estiloCartao: React.CSSProperties = { left: "50%", top: "50%", transform: "translate(-50%, -50%)", width: larguraCartao };
  if (caixa && vw) {
    const vh = window.innerHeight;
    const cabeDireita = caixa.left + caixa.width + P + 16 + larguraCartao < vw;
    if (cabeDireita) {
      // ao lado do elemento (itens do menu lateral)
      const top = Math.min(Math.max(16, caixa.top + caixa.height / 2 - 90), vh - 220);
      estiloCartao = { left: caixa.left + caixa.width + P + 16, top, width: larguraCartao };
    } else {
      // acima ou abaixo (botões no topo ou no canto)
      const left = Math.min(Math.max(16, caixa.left + caixa.width - larguraCartao), vw - larguraCartao - 16);
      estiloCartao =
        caixa.top > vh / 2
          ? { left, bottom: vh - caixa.top + P + 12, width: larguraCartao }
          : { left, top: caixa.top + caixa.height + P + 12, width: larguraCartao };
    }
  }

  return (
    <div className="painel fixed inset-0 z-[100]" role="dialog" aria-modal="true" aria-label={`Tour do painel: ${passo.titulo}`}>
      {caixa ? (
        <div
          className="pointer-events-none fixed rounded-xl ring-2 ring-white/80 transition-all duration-300 ease-out"
          style={{
            top: caixa.top - P,
            left: caixa.left - P,
            width: caixa.width + P * 2,
            height: caixa.height + P * 2,
            boxShadow: "0 0 0 9999px rgba(12, 18, 26, 0.62)",
          }}
        />
      ) : (
        <div className="fixed inset-0 bg-[rgba(12,18,26,0.62)]" />
      )}
      {/* bloqueia cliques no painel durante o tour */}
      <div className="fixed inset-0" />

      <div key={i} className="tour-cartao fixed rounded-xl bg-white p-5 text-tinta shadow-2xl" style={estiloCartao}>
        <div className="flex items-start justify-between gap-3">
          <p className="text-[12px] font-medium tracking-[0.08em] text-pedra uppercase">
            Passo {i + 1} de {passos.length}
          </p>
          <button type="button" onClick={onFechar} className="-mt-1 -mr-1 grid size-7 place-items-center rounded-md text-pedra hover:bg-[#efeeea]" aria-label="Fechar tour">
            <X className="size-4" />
          </button>
        </div>
        <h3 className="mt-2 text-[18px] leading-tight font-semibold">{passo.titulo}</h3>
        <p className="mt-2 text-[14px] leading-snug text-pedra">{passo.texto}</p>
        <div className="mt-4 h-1 overflow-hidden rounded-full bg-[#efeeea]">
          <div className="h-full rounded-full bg-azul transition-all duration-300" style={{ width: `${((i + 1) / passos.length) * 100}%` }} />
        </div>
        <div className="mt-4 flex items-center gap-2">
          {i === 0 ? (
            <button type="button" onClick={onFechar} className="h-9 rounded-lg px-3 text-[13.5px] text-pedra hover:bg-[#efeeea]">
              Pular tour
            </button>
          ) : (
            <button type="button" onClick={() => setI(i - 1)} className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#e7e5e0] px-3 text-[13.5px] hover:bg-[#f6f6f3]">
              <ArrowLeft className="size-3.5" /> Voltar
            </button>
          )}
          <button
            type="button"
            onClick={() => (ultimo ? onFechar() : setI(i + 1))}
            className="ml-auto inline-flex h-9 items-center gap-1.5 rounded-lg bg-azul px-4 text-[13.5px] font-medium text-white hover:bg-azul/90"
          >
            {i === 0 ? "Começar" : ultimo ? "Concluir" : "Próximo"} {!ultimo && <ArrowRight className="size-3.5" />}
          </button>
        </div>
      </div>
    </div>
  );
}
