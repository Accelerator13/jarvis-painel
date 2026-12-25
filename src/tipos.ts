/** Eventos que o servidor do HUD do Jarvis manda por Server-Sent Events (/eventos). */

export type EstadoJarvis = "iniciando" | "dormindo" | "ouvindo" | "pensando" | "falando" | string;

export interface Gpu {
  nome: string;
  uso: number;
  temp: number;
  vram_usada: number;
  vram_total: number;
}

export interface Telemetria {
  cpu: number;
  ram_usada: number;
  ram_total: number;
  gpu: Gpu | null;
}

export interface Timer {
  id: number;
  nome: string;
  /** Fim em segundos desde 1970 (time.time() no Python). */
  fim: number;
  /** Duração total em segundos. */
  total: number;
}

interface Base {
  hora?: string;
}

export type Evento =
  | (Base & { tipo: "estado"; estado: EstadoJarvis; texto?: string })
  | (Base & { tipo: "usuario"; texto: string })
  | (Base & { tipo: "resposta"; texto: string })
  | (Base & { tipo: "ferramenta"; nome: string; argumentos?: Record<string, unknown>; resultado?: string })
  | (Base & { tipo: "aviso"; texto: string })
  | (Base & { tipo: "telemetria" } & Telemetria)
  | (Base & { tipo: "timers"; lista: Timer[] })
  | (Base & { tipo: string; [chave: string]: unknown });

export type TipoMensagem = "usuario" | "resposta" | "ferramenta" | "aviso";

export interface Mensagem {
  id: number;
  tipo: TipoMensagem;
  hora: string;
  texto: string;
  /** Só nas ferramentas: o nome dela. */
  ferramenta?: string;
}

export type Conexao = "conectando" | "online" | "offline" | "demo";

/** Um dia do histórico que o Jarvis guarda (estatisticas.json), via /historico.json. */
export interface DiaHistorico {
  dia: string; // "2026-12-22"
  pedidos: number;
  foco: number;
  ferramentas: Record<string, number>;
  horas: Record<string, number>; // "21": 3
  jogos?: Record<string, number>; // minutos por jogo: { "League of Legends": 95 }
}

export interface Protocolo {
  chave: string;
  nome: string;
}

/** De onde vêm os eventos: o Jarvis de verdade ou a simulação. */
export interface Fonte {
  readonly modo: "aovivo" | "demo";
  iniciar(aoEvento: (evento: Evento) => void, aoConectar: (conexao: Conexao) => void): void;
  parar(): void;
  enviar(texto: string): Promise<void>;
  /** Últimos 30 dias (vazio se não houver). */
  historico(): Promise<DiaHistorico[]>;
  protocolos(): Promise<Protocolo[]>;
}
