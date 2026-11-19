"use client";

import { useEffect, useRef } from "react";

/**
 * Prancha de desenho técnico: vista lateral de uma poltrona traçada conforme a
 * página rola (traço a traço, com a ponta do lápis seguindo a linha). No fim
 * entram cotas e especificações, e a assinatura do designer é escrita à mão.
 *
 * Progresso: no desktop a prancha fica fixa (sticky) e acompanha a rolagem da
 * <section> inteira; no mobile ela rola junto com o texto, então o progresso
 * acompanha a própria prancha atravessando a tela.
 */

// vista lateral, na ordem em que o lápis passa (chão → concha → estofado → braço → pés)
const TRACOS = [
  "M90 410 L 560 410",
  "M150 262 C 210 276 300 282 352 274 C 392 266 410 214 424 160 C 432 128 438 104 444 90",
  "M444 90 C 440 84 433 86 430 92",
  "M430 92 C 424 104 418 126 410 156 C 396 206 378 255 344 262 C 298 270 214 264 156 251",
  "M156 251 C 150 251 146 256 150 262",
  "M168 250 C 168 230 186 226 220 228 C 270 231 320 236 342 244",
  "M344 256 C 346 244 349 234 352 224",
  "M360 198 C 372 160 384 126 396 104 C 402 94 412 92 418 100",
  "M408 202 C 340 206 260 208 206 204 C 194 203 190 214 200 218 C 250 220 340 218 404 214",
  "M214 218 L 206 254",
  "M190 270 L 170 410",
  "M206 272 L 179 410",
  "M324 278 L 361 410",
  "M341 276 L 370 410",
  "M190 326 L 346 326",
  "M188 336 L 348 336",
];

// assinatura "Bosco" em traço contínuo + sublinhado
const ASSINATURA = [
  "M24 92 C 30 70 38 40 48 12 C 78 4 96 18 82 38 C 74 48 60 50 52 48 C 84 46 100 62 88 80 C 78 94 50 96 34 86 C 56 90 74 80 84 72 C 86 58 100 50 108 54 C 116 60 112 78 100 80 C 90 82 88 70 94 62 C 100 56 110 56 118 56 C 122 54 126 52 128 50 C 136 62 142 70 136 78 C 132 84 122 82 120 78 C 128 82 140 78 146 72 C 152 62 160 54 166 56 C 170 58 168 62 166 62 C 158 52 146 62 148 72 C 150 82 162 82 172 74 C 176 60 190 52 198 58 C 206 66 198 82 188 80 C 178 78 180 64 190 60 C 210 56 240 50 270 38",
  "M30 104 C 110 98 210 96 290 88",
];

/** fatia do progresso usada por cada fase */
const FIM_DESENHO = 0.72;
const INICIO_ASSINATURA = 0.8;

export function DesenhoMovel({ assinatura = true }: { assinatura?: boolean }) {
  const svg = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const el = svg.current;
    if (!el) return;
    const tracos = Array.from(el.querySelectorAll<SVGPathElement>("path.traco"));
    const assin = Array.from(el.querySelectorAll<SVGPathElement>("path.assin"));
    const lapis = el.querySelector<SVGCircleElement>("circle.lapis");
    const guias = el.querySelector<SVGGElement>("g.guias");
    const cotas = el.querySelector<SVGGElement>("g.cotas");

    const preparar = (ps: SVGPathElement[]) => {
      const comps = ps.map((p) => p.getTotalLength());
      ps.forEach((p, i) => {
        p.style.strokeDasharray = `${comps[i]}`;
        p.style.strokeDashoffset = `${comps[i]}`;
      });
      return { comps, total: comps.reduce((a, b) => a + b, 0) };
    };
    const t = preparar(tracos);
    const a = preparar(assin);

    /** revela `fracao` (0–1) do conjunto em sequência; devolve a ponta atual */
    const revelar = (ps: SVGPathElement[], m: { comps: number[]; total: number }, fracao: number) => {
      let restante = fracao * m.total;
      let ponta: DOMPoint | null = null;
      ps.forEach((p, i) => {
        const feito = Math.min(m.comps[i], Math.max(0, restante));
        p.style.strokeDashoffset = `${m.comps[i] - feito}`;
        if (feito > 0 && feito < m.comps[i]) ponta = p.getPointAtLength(feito);
        restante -= m.comps[i];
      });
      return ponta as DOMPoint | null;
    };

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
      const p = Math.min(1, Math.max(0, calcular()));
      const pontaDesenho = revelar(tracos, t, Math.min(1, p / FIM_DESENHO));
      const pa = Math.min(1, Math.max(0, (p - INICIO_ASSINATURA) / (1 - INICIO_ASSINATURA)));
      revelar(assin, a, pa);
      if (guias) guias.style.opacity = p > 0.02 ? "1" : "0";
      if (cotas) cotas.style.opacity = p >= FIM_DESENHO ? "1" : "0";
      if (lapis) {
        lapis.style.opacity = pontaDesenho ? "1" : "0";
        if (pontaDesenho) {
          lapis.setAttribute("cx", String(pontaDesenho.x));
          lapis.setAttribute("cy", String(pontaDesenho.y));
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
      viewBox={assinatura ? "60 40 545 520" : "60 40 545 440"}
      className="h-auto w-full"
      role="img"
      aria-label="Desenho técnico de uma poltrona, vista lateral, com cotas e a assinatura do designer"
    >
      <g stroke="currentColor" fill="none" strokeLinecap="round" strokeLinejoin="round">
        {/* linhas de construção */}
        <g className="guias" style={{ opacity: 0, transition: "opacity 0.8s ease" }}>
          <g strokeWidth="0.8" strokeDasharray="2 5" opacity="0.35">
            <path d="M352 274 L 456 50" />
            <path d="M110 262 L 400 262" />
            <path d="M392 262 A 40 40 0 0 0 368 236" />
          </g>
        </g>

        <g strokeWidth="1.6">
          {TRACOS.map((d, i) => (
            <path key={i} d={d} className="traco" />
          ))}
        </g>

        {/* cotas (mm) e especificações */}
        <g className="cotas" style={{ opacity: 0, transition: "opacity 0.7s ease" }}>
          <g strokeWidth="0.9">
            <path d="M500 90 L 500 410 M494 90 L 506 90 M494 410 L 506 410" />
            <path d="M120 262 L 120 410 M114 262 L 126 262 M114 410 L 126 410" />
            <path d="M150 444 L 444 444 M150 438 L 150 450 M444 438 L 444 450" />
            <path d="M412 124 L 386 100 L 246 100" />
            <path d="M366 380 L 470 380" />
            <path d="M240 230 L 240 154 L 150 154" />
          </g>
          <g fill="currentColor" stroke="none" fontSize="13" letterSpacing="0.03em" className="font-[family-name:var(--font-plex)]">
            <text x="514" y="254">820</text>
            <text x="104" y="340" transform="rotate(-90 104 340)" textAnchor="middle">
              420
            </text>
            <text x="297" y="462" textAnchor="middle">
              780
            </text>
            <text x="404" y="252">105°</text>
            <text x="246" y="92">MULTILAMINADO CURVO</text>
            <text x="378" y="372">FREIJÓ MACIÇO</text>
            <text x="150" y="146">ESPUMA D33 · LINHO</text>
          </g>
        </g>

        {assinatura && (
          <g transform="translate(320 450) scale(0.9)" stroke="#1d344b" strokeWidth="2.2">
            {ASSINATURA.map((d, i) => (
              <path key={i} d={d} className="assin" />
            ))}
          </g>
        )}
      </g>
      <circle className="lapis" r="4" fill="#1d344b" style={{ opacity: 0, transition: "opacity 0.2s" }} />
    </svg>
  );
}
