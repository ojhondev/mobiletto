"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

/**
 * Fotos empilhadas que se alternam sozinhas (crossfade) a cada `intervalo` ms.
 * Pausa enquanto a aba está oculta. Com uma foto só, vira uma imagem comum.
 */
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
  const [atual, setAtual] = useState(0);

  useEffect(() => {
    if (lista.length < 2) return;
    const t = setInterval(() => {
      if (!document.hidden) setAtual((i) => (i + 1) % lista.length);
    }, intervalo);
    return () => clearInterval(t);
  }, [lista.length, intervalo]);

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
          className={cn("object-cover transition-opacity duration-700 ease-out motion-reduce:transition-none", i === atual ? "opacity-100" : "opacity-0")}
        />
      ))}
    </div>
  );
}
