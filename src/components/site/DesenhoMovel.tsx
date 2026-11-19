"use client";

import { useEffect, useRef } from "react";

/**
 * Poltrona desenhada "à mão" conforme a página rola: cada traço é revelado na
 * ordem, uma ponta de lápis segue a linha e as cotas aparecem no fim.
 * O progresso acompanha a rolagem da <section> que contém o desenho.
 */

// traços na ordem em que são desenhados (contorno → detalhes → pés → chão)
const TRACOS = [
  // encosto
  "M160 252 C 150 190 162 110 210 80 C 260 52 340 52 390 80 C 438 110 446 190 412 252",
  "M190 245 C 184 190 196 130 230 108 C 266 88 334 88 370 108 C 404 130 414 190 400 245",
  // assento
  "M150 250 C 230 262 350 262 420 250",
  "M120 300 C 112 285 130 262 150 250",
  "M440 300 C 452 284 438 262 420 250",
  "M120 300 C 200 318 360 318 440 300",
  "M120 300 L 122 330 C 200 348 360 348 438 330 L 440 300",
  // braços
  "M120 300 C 96 296 82 270 88 236 C 94 205 118 196 140 204 C 158 212 160 236 152 256",
  "M440 300 C 466 296 480 270 474 236 C 468 205 444 196 422 204 C 404 212 402 236 410 256",
  // costuras do encosto
  "M300 66 C 302 120 302 180 300 238",
  "M245 92 C 238 140 236 190 238 240",
  "M355 92 C 362 140 364 190 362 240",
  // pés
  "M142 338 L 128 410",
  "M418 338 L 434 410",
  "M204 346 L 198 394",
  "M362 346 L 368 394",
  // sombra no chão
  "M104 420 C 210 436 360 436 466 420",
];

const GUIAS = ["M60 410 L 540 410", "M300 36 L 300 440"];

export function DesenhoMovel() {
  const svg = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const el = svg.current;
    if (!el) return;
    const caminhos = Array.from(el.querySelectorAll<SVGPathElement>("path.traco"));
    const lapis = el.querySelector<SVGCircleElement>("circle.lapis");
    const cotas = el.querySelector<SVGGElement>("g.cotas");
    const comps = caminhos.map((p) => p.getTotalLength());
    const total = comps.reduce((a, b) => a + b, 0);
    caminhos.forEach((p, i) => {
      p.style.strokeDasharray = `${comps[i]}`;
      p.style.strokeDashoffset = `${comps[i]}`;
    });

    const reduzir = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const secao = el.closest("section") ?? el.parentElement!;
    let raf = 0;

    const desenhar = () => {
      raf = 0;
      let progresso = 1;
      if (!reduzir) {
        const r = secao.getBoundingClientRect();
        const vh = window.innerHeight;
        // começa quando a seção entra (topo a 85% da tela) e termina perto do fim dela
        progresso = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / Math.max(1, r.height * 0.75)));
      }
      let restante = progresso * total;
      let ponta: DOMPoint | null = null;
      caminhos.forEach((p, i) => {
        const feito = Math.min(comps[i], Math.max(0, restante));
        p.style.strokeDashoffset = `${comps[i] - feito}`;
        if (feito > 0 && feito < comps[i]) ponta = p.getPointAtLength(feito);
        restante -= comps[i];
      });
      if (lapis) {
        const pt = ponta as DOMPoint | null;
        lapis.style.opacity = pt ? "1" : "0";
        if (pt) {
          lapis.setAttribute("cx", String(pt.x));
          lapis.setAttribute("cy", String(pt.y));
        }
      }
      if (cotas) cotas.style.opacity = progresso >= 0.98 ? "1" : "0";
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
    <svg ref={svg} viewBox="40 20 520 450" className="h-auto w-full" role="img" aria-label="Desenho de uma poltrona sendo traçado à mão">
      <defs>
        {/* leve tremor de traço feito à mão */}
        <filter id="traco-a-mao" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="7" result="ruido" />
          <feDisplacementMap in="SourceGraphic" in2="ruido" scale="2.6" />
        </filter>
      </defs>
      <g stroke="currentColor" fill="none" strokeLinecap="round" strokeLinejoin="round">
        {GUIAS.map((d) => (
          <path key={d} d={d} strokeWidth="1" strokeDasharray="3 7" opacity="0.25" />
        ))}
        <g filter="url(#traco-a-mao)" strokeWidth="2.4">
          {TRACOS.map((d, i) => (
            <path key={i} d={d} className="traco" />
          ))}
        </g>
        <g className="cotas" style={{ opacity: 0, transition: "opacity 0.6s ease" }} strokeWidth="1.2">
          <path d="M128 448 L 434 448 M128 441 L 128 455 M434 441 L 434 455" />
          <path d="M520 66 L 520 410 M513 66 L 527 66 M513 410 L 527 410" />
          <text x="281" y="466" fill="currentColor" stroke="none" fontSize="15" textAnchor="middle">
            78 cm
          </text>
          <text x="536" y="242" fill="currentColor" stroke="none" fontSize="15" transform="rotate(90 536 242)" textAnchor="middle">
            76 cm
          </text>
        </g>
      </g>
      <circle className="lapis" r="4.5" fill="#1d344b" style={{ opacity: 0, transition: "opacity 0.2s" }} />
    </svg>
  );
}
