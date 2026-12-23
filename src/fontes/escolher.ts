import type { Idioma } from "../i18n";
import type { Fonte } from "../tipos";
import { FonteAoVivo } from "./aovivo";
import { FonteDemo } from "./demo";

/**
 * Ao vivo quando o painel é aberto pelo Jarvis (http://127.0.0.1:8765/painel/ ou npm run dev);
 * demonstração no GitHub Pages ou em qualquer outro lugar. ?modo=demo ou ?modo=aovivo força um dos dois.
 */
export function escolherModo(local: Pick<Location, "hostname" | "search">): "aovivo" | "demo" {
  const pedido = new URLSearchParams(local.search).get("modo");
  if (pedido === "demo" || pedido === "aovivo") return pedido;
  const ehLocal = ["127.0.0.1", "localhost", "[::1]"].includes(local.hostname);
  return ehLocal ? "aovivo" : "demo";
}

export function criarFonte(modo: "aovivo" | "demo", idioma: () => Idioma = () => "pt"): Fonte {
  return modo === "aovivo" ? new FonteAoVivo() : new FonteDemo({ idioma });
}
