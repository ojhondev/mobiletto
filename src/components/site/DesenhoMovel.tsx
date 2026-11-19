"use client";

import { useEffect, useRef } from "react";
import { cenaIso } from "./desenho-iso";

/**
 * Croqui isométrico a nanquim (preto e branco) desenhado conforme a página rola:
 * móvel a móvel, de trás para a frente, com a ponta da caneta seguindo o traço.
 * No fim entra o pontilhado do tapete e a assinatura do designer é escrita à mão.
 *
 * Progresso: no desktop a prancha fica fixa (sticky) e acompanha a rolagem da
 * <section> inteira; no mobile ela rola junto com o texto, então o progresso
 * acompanha a própria prancha atravessando a tela.
 */

const { objetos, pontos } = cenaIso();

// rubrica do designer (reprodução do traço do croqui original)
const ASSINATURA = [
  "M0 40 C 10 38 18 30 22 22 C 25 16 20 14 18 20 C 15 30 16 42 20 44 C 26 46 30 34 34 30 C 37 27 38 34 36 38 C 40 32 46 26 50 30 C 52 34 48 40 52 38 C 58 34 62 28 66 30 C 68 34 64 40 70 38 C 80 34 96 36 110 34",
  "M4 32 C 30 30 70 28 112 24",
  "M92 8 C 100 6 110 4 118 4 C 112 14 104 28 98 42 C 90 60 70 70 46 68 C 26 66 22 54 34 50",
];

const LARGURA_VB = 910;
const FIM_DESENHO = 0.74;
const INICIO_ASSINATURA = 0.8;
const ESPESSURA_PX = 1.25; // espessura do nanquim na tela, em qualquer tamanho

export function DesenhoMovel({ assinatura = true }: { assinatura?: boolean }) {
  const svg = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const el = svg.current;
    if (!el) return;
    const grupos = Array.from(el.querySelectorAll<SVGGElement>("g.objeto"));
    const tracos = grupos.map((g) => Array.from(g.querySelectorAll<SVGPathElement>("path.traco")));
    const fundos = grupos.map((g) => g.querySelector<SVGGElement>("g.fundo"));
    const assin = Array.from(el.querySelectorAll<SVGPathElement>("path.assin"));
    const caneta = el.querySelector<SVGCircleElement>("circle.caneta");
    const tapete = el.querySelector<SVGGElement>("g.tapete");

    const comp = (p: SVGPathElement) => {
      const c = p.getTotalLength();
      p.style.strokeDasharray = `${c}`;
      p.style.strokeDashoffset = `${c}`;
      return c;
    };
    const compsObj = tracos.map((ps) => ps.map(comp));
    const total = compsObj.flat().reduce((a, b) => a + b, 0);
    const compsAssin = assin.map(comp);
    const totalAssin = compsAssin.reduce((a, b) => a + b, 0);

    const reduzir = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const desktop = window.matchMedia("(min-width: 1024px)");
    const secao = el.closest("section") ?? el.parentElement!;
    const prancha = el.closest<HTMLElement>("[data-prancha]") ?? el;
    let raf = 0;

    const calcular = () => {
      if (reduzir) return 1;
      const vh = window.innerHeight;
      if (desktop.matches) {
        const r = secao.getBoundingClientRect();
        return (vh * 0.85 - r.top) / Math.max(1, r.height * 0.7);
      }
      // mobile: começa com a prancha entrando e termina antes de ela sair por cima
      const r = prancha.getBoundingClientRect();
      const inicio = vh - r.height * 0.35;
      const fim = Math.min(vh * 0.12, vh - r.height - 16);
      return (inicio - r.top) / Math.max(1, inicio - fim);
    };

    const desenhar = () => {
      raf = 0;
      el.style.setProperty("--traco", String((ESPESSURA_PX * LARGURA_VB) / Math.max(1, el.clientWidth)));
      const p = Math.min(1, Math.max(0, calcular()));
      let restante = Math.min(1, p / FIM_DESENHO) * total;
      let ponta: DOMPoint | null = null;
      tracos.forEach((ps, o) => {
        // o fundo do móvel (que cobre o que está atrás) entra quando a caneta chega nele
        const fundo = fundos[o];
        if (fundo) fundo.style.opacity = restante > 0 ? "1" : "0";
        ps.forEach((path, i) => {
          const c = compsObj[o][i];
          const feito = Math.min(c, Math.max(0, restante));
          path.style.strokeDashoffset = `${c - feito}`;
          if (feito > 0 && feito < c) ponta = path.getPointAtLength(feito);
          restante -= c;
        });
      });
      let resto = Math.min(1, Math.max(0, (p - INICIO_ASSINATURA) / (1 - INICIO_ASSINATURA))) * totalAssin;
      assin.forEach((path, i) => {
        const feito = Math.min(compsAssin[i], Math.max(0, resto));
        path.style.strokeDashoffset = `${compsAssin[i] - feito}`;
        resto -= compsAssin[i];
      });
      if (tapete) tapete.style.opacity = p >= FIM_DESENHO ? "1" : "0";
      if (caneta) {
        const pt = ponta as DOMPoint | null;
        caneta.style.opacity = pt ? "1" : "0";
        if (pt) {
          caneta.setAttribute("cx", String(pt.x));
          caneta.setAttribute("cy", String(pt.y));
        }
      }
    };
    const agendar = () => {
      if (!raf) raf = requestAnimationFrame(desenhar);
    };
    desenhar();
    window.addEventListener("scroll", agendar, { passive: true });
    window.addEventListener("resize", agendar);
    return () => {
      window.removeEventListener("scroll", agendar);
      window.removeEventListener("resize", agendar);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <svg
      ref={svg}
      viewBox={`-428 -368 ${LARGURA_VB} 722`}
      className="h-auto w-full text-[#111]"
      role="img"
      aria-label="Croqui a nanquim de uma estação de trabalho, com cadeiras, armário e luminária, assinado pelo designer"
    >
      <g stroke="currentColor" fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ strokeWidth: "var(--traco, 3)" }}>
        {objetos.map((o, i) => (
          <g key={i} className="objeto">
            {o.preenchimentos.length > 0 && (
              <g className="fundo" fill="#fff" stroke="none" style={{ opacity: 0 }}>
                {o.preenchimentos.map((d, j) => (
                  <path key={j} d={d} />
                ))}
              </g>
            )}
            {o.tracos.map((d, j) => (
              <path key={j} d={d} className="traco" />
            ))}
          </g>
        ))}
        <g className="tapete" fill="currentColor" stroke="none" style={{ opacity: 0, transition: "opacity 0.8s ease" }}>
          {pontos.map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="2" />
          ))}
        </g>
        {assinatura && (
          <g transform="translate(318 256) scale(1.25)">
            {ASSINATURA.map((d, i) => (
              <path key={i} d={d} className="assin" />
            ))}
          </g>
        )}
      </g>
      <circle className="caneta" r="5" fill="currentColor" style={{ opacity: 0, transition: "opacity 0.2s" }} />
    </svg>
  );
}
