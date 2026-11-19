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

// assinatura "Bosco" em cursiva rápida (traço contínuo + volta final) e sublinhado
const ASSINATURA = [
  "M18 94 C 26 72 34 42 44 10 C 42 22 40 30 38 36 C 60 2 96 8 84 32 C 78 44 62 50 50 50 C 86 46 104 64 88 82 C 76 96 44 98 22 88 C 46 90 70 82 84 72 C 86 58 100 50 108 54 C 116 60 112 78 100 80 C 90 82 88 70 94 62 C 100 56 110 56 118 56 C 122 54 126 52 128 50 C 136 62 142 70 136 78 C 132 84 122 82 120 78 C 128 82 140 78 146 72 C 152 62 160 54 166 56 C 170 58 168 62 166 62 C 158 52 146 62 148 72 C 150 82 162 82 172 74 C 176 60 190 52 198 58 C 206 66 198 82 188 80 C 178 78 180 64 190 60 C 214 56 236 50 252 40 C 262 34 268 28 264 26 C 256 30 248 50 244 70 C 238 96 214 112 180 112 C 150 112 140 102 150 96",
  "M14 104 C 90 96 190 94 296 84",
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
          <g transform="translate(294 250) scale(0.62) skewX(-10)">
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
