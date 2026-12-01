"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

/**
 * Fotos empilhadas que se alternam sozinhas a cada `intervalo` ms.
 * A nova foto surge devagar POR CIMA da anterior (que continua visível embaixo,
 * sem "piscar" o fundo), com uma leve aproximação de câmera.
 * Pausa enquanto a aba está oculta. Com uma foto só, vira uma imagem comum.
 */
const FADE = 1500; // ms da entrada (igual ao CSS .foto-alternada; menor que o intervalo)

export function FotosAlternadas({
  fotos,
  alt,
  sizes,
  intervalo = 2000,
  className,
}: {
  fotos: string[];
  alt: string;
  sizes: string;
  intervalo?: number;
  className?: string;
}) {
  const lista = fotos.filter(Boolean);
  const [{ atual, anterior }, setEstado] = useState({ atual: 0, anterior: -1 });

  useEffect(() => {
    if (lista.length < 2) return;
    const t = setInterval(() => {
      if (!document.hidden) setEstado((e) => ({ atual: (e.atual + 1) % lista.length, anterior: e.atual }));
    }, intervalo);
    return () => clearInterval(t);
  }, [lista.length, intervalo]);

  // terminada a entrada, a foto de baixo volta a ficar oculta (sem transição, invisível
  // por estar coberta) — assim ela pode surgir com o mesmo efeito na próxima vez
  useEffect(() => {
    if (anterior < 0) return;
    const t = setTimeout(() => setEstado((e) => ({ ...e, anterior: -1 })), FADE + 100);
    return () => clearTimeout(t);
  }, [anterior]);

  if (!lista.length) return null;
  return (
    <div className={cn("foto", className)}>
      {lista.map((src, i) => (
        <Image
          key={src + i}
          src={src}
          alt={i === atual ? alt : ""}
          aria-hidden={i !== atual}
          fill
          sizes={sizes}
          priority={false}
          data-estado={i === atual ? "atual" : i === anterior ? "anterior" : undefined}
          className="foto-alternada object-cover"
        />
      ))}
    </div>
  );
}
