import type { Conexao, DiaHistorico, Evento, Fonte, Protocolo } from "../tipos";

/**
 * O Jarvis de verdade. O painel é servido pelo próprio servidor do HUD (http://127.0.0.1:8765/painel/),
 * então /eventos e /comando são do mesmo endereço: sem CORS e sem abrir nada para a internet.
 */
export class FonteAoVivo implements Fonte {
  readonly modo = "aovivo" as const;
  private origem: EventSource | null = null;

  constructor(private readonly base = "") {}

  iniciar(aoEvento: (evento: Evento) => void, aoConectar: (conexao: Conexao) => void): void {
    this.parar();
    aoConectar("conectando");
    const origem = new EventSource(`${this.base}/eventos`);
    this.origem = origem;
    origem.onopen = () => aoConectar("online");
    // o EventSource reconecta sozinho; enquanto isso, mostra "offline"
    origem.onerror = () => aoConectar("offline");
    origem.onmessage = (mensagem: MessageEvent<string>) => {
      try {
        const evento = JSON.parse(mensagem.data) as Evento;
        if (evento && typeof evento.tipo === "string") aoEvento(evento);
      } catch {
        // linha que não é JSON (não deveria acontecer): ignora
      }
    };
  }

  parar(): void {
    this.origem?.close();
    this.origem = null;
  }

  async enviar(texto: string): Promise<void> {
    const resposta = await fetch(`${this.base}/comando`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ texto }),
    });
    if (!resposta.ok) throw new Error(`O Jarvis respondeu ${resposta.status}`);
  }

  private async json<T>(caminho: string, chave: string): Promise<T[]> {
    try {
      const resposta = await fetch(`${this.base}${caminho}`, { cache: "no-store" });
      if (!resposta.ok) return [];
      const dados = (await resposta.json()) as Record<string, unknown>;
      return Array.isArray(dados[chave]) ? (dados[chave] as T[]) : [];
    } catch {
      return []; // Jarvis antigo (sem esses endereços) ou fora do ar: o painel segue sem isso
    }
  }

  historico(): Promise<DiaHistorico[]> {
    return this.json<DiaHistorico>("/historico.json", "dias");
  }

  protocolos(): Promise<Protocolo[]> {
    return this.json<Protocolo>("/protocolos.json", "protocolos");
  }
}
