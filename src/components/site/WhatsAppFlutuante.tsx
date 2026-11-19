"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { X } from "lucide-react";

/** Ícone oficial do WhatsApp (Simple Icons, CC0). */
function IconeWhatsApp({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    </svg>
  );
}

/**
 * Botão flutuante de WhatsApp (canto inferior direito), nativo — sem app de terceiros.
 * Clique abre um cartão de boas-vindas; "Iniciar conversa" leva ao WhatsApp.
 */
export function WhatsAppFlutuante({
  numero,
  texto,
  boasVindas,
  mensagem,
}: {
  numero: string;
  texto: string;
  boasVindas: string;
  mensagem: string;
}) {
  const [aberto, setAberto] = useState(false);
  const [visivel, setVisivel] = useState(false);
  const link = `https://wa.me/${numero.replace(/\D/g, "")}?text=${encodeURIComponent(mensagem)}`;

  // entra suavemente depois do carregamento, para não competir com a abertura da página
  useEffect(() => {
    const t = window.setTimeout(() => setVisivel(true), 1200);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!aberto) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setAberto(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [aberto]);

  if (!visivel) return null;

  return (
    <div className="zap fixed right-4 bottom-4 z-[70] flex flex-col items-end gap-3 sm:right-6 sm:bottom-6">
      {aberto && (
        <div role="dialog" aria-label="Conversar no WhatsApp" className="zap-cartao w-[300px] overflow-hidden rounded-[10px] bg-white shadow-[0_18px_50px_-12px_rgba(0,0,0,0.35)]">
          <div className="flex items-center gap-3 bg-[#075e54] px-4 py-3 text-white">
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-white p-1.5">
              <Image src="/brand/mobiletto-simbolo-azul.png" alt="" width={800} height={875} sizes="28px" className="h-full w-auto" />
            </span>
            <span className="min-w-0 flex-1 leading-tight">
              <span className="block text-[15px] font-semibold">Mobiletto</span>
              <span className="block text-[12px] text-white/75">Responde em instantes</span>
            </span>
            <button type="button" onClick={() => setAberto(false)} className="grid size-8 place-items-center rounded-full hover:bg-white/15" aria-label="Fechar">
              <X className="size-4" />
            </button>
          </div>
          <div className="bg-[#efeae2] px-4 py-5">
            <div className="relative max-w-[90%] rounded-[8px] rounded-tl-none bg-white px-3.5 py-2.5 text-[14px] leading-snug text-tinta shadow-sm">
              <span className="mb-0.5 block text-[12px] font-semibold text-[#075e54]">Mobiletto</span>
              {boasVindas}
            </div>
          </div>
          <div className="p-3">
            <a
              href={link}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-11 items-center justify-center gap-2 rounded-full bg-[#25d366] text-[15px] font-semibold text-white transition-colors hover:bg-[#1ebe5b]"
            >
              <IconeWhatsApp className="size-5" /> Iniciar conversa
            </a>
          </div>
        </div>
      )}

      <div className="flex items-center gap-3">
        {!aberto && texto && (
          <button
            type="button"
            onClick={() => setAberto(true)}
            className="zap-balao relative hidden rounded-[8px] bg-white px-3.5 py-2 text-[14px] text-tinta shadow-[0_6px_20px_-6px_rgba(0,0,0,0.3)] sm:block"
          >
            {texto}
          </button>
        )}
        <button
          type="button"
          onClick={() => setAberto((v) => !v)}
          className="grid size-14 place-items-center rounded-full bg-[#25d366] text-white shadow-[0_10px_28px_-6px_rgba(37,211,102,0.6)] transition-transform hover:scale-105"
          aria-label={aberto ? "Fechar conversa do WhatsApp" : texto || "Falar no WhatsApp"}
          aria-expanded={aberto}
        >
          {aberto ? <X className="size-6" /> : <IconeWhatsApp className="size-7" />}
        </button>
      </div>
    </div>
  );
}
