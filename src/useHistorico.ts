import { useEffect, useState } from "react";
import type { DiaHistorico, Fonte, Protocolo } from "./tipos";

/** Histórico dos últimos 30 dias e lista de protocolos; atualiza a cada minuto. */
export function useHistorico(fonte: Fonte, idioma = "pt", intervaloMs = 60_000) {
  const [dias, setDias] = useState<DiaHistorico[]>([]);
  const [protocolos, setProtocolos] = useState<Protocolo[]>([]);

  useEffect(() => {
    let vivo = true;
    const buscar = async () => {
      const [h, p] = await Promise.all([fonte.historico(), fonte.protocolos()]);
      if (vivo) {
        setDias(h);
        setProtocolos(p);
      }
    };
    void buscar();
    const id = setInterval(() => void buscar(), intervaloMs);
    return () => {
      vivo = false;
      clearInterval(id);
    };
  }, [fonte, idioma, intervaloMs]); // idioma: a demonstração traduz os nomes dos protocolos

  return { dias, protocolos };
}
