import type { Conexao, EstadoJarvis, Evento, Mensagem, Telemetria, Timer, TipoMensagem } from "../tipos";

export const MAX_MENSAGENS = 200;
export const MAX_PONTOS = 60; // 60 leituras de telemetria (uns 2 minutos)

export interface Ponto {
  cpu: number;
  gpu: number | null;
}

export interface EstadoPainel {
  conexao: Conexao;
  estado: EstadoJarvis;
  textoEstado: string;
  telemetria: Telemetria | null;
  historicoTelemetria: Ponto[];
  timers: Timer[];
  mensagens: Mensagem[];
  /** Quantas vezes cada ferramenta foi usada nesta sessão. */
  usoFerramentas: Record<string, number>;
  /** Quantos pedidos por hora do dia (0 a 23). */
  pedidosPorHora: number[];
  proximoId: number;
}

export const estadoInicial: EstadoPainel = {
  conexao: "conectando",
  estado: "iniciando",
  textoEstado: "Iniciando",
  telemetria: null,
  historicoTelemetria: [],
  timers: [],
  mensagens: [],
  usoFerramentas: {},
  pedidosPorHora: Array(24).fill(0),
  proximoId: 1,
};

export type Acao = { tipo: "evento"; evento: Evento } | { tipo: "conexao"; conexao: Conexao } | { tipo: "limpar" };

const TIPOS_DE_MENSAGEM: TipoMensagem[] = ["usuario", "resposta", "ferramenta", "aviso"];

function horaDoEvento(evento: Evento): string {
  if (typeof evento.hora === "string" && evento.hora) return evento.hora;
  return new Date().toTimeString().slice(0, 8);
}

function adicionarMensagem(estado: EstadoPainel, evento: Evento): EstadoPainel {
  const tipo = evento.tipo as TipoMensagem;
  const hora = horaDoEvento(evento);
  const dados = evento as Record<string, unknown>;
  const mensagem: Mensagem =
    tipo === "ferramenta"
      ? {
          id: estado.proximoId,
          tipo,
          hora,
          ferramenta: String(dados.nome ?? "?"),
          texto: String(dados.resultado ?? ""),
        }
      : { id: estado.proximoId, tipo, hora, texto: String(dados.texto ?? "") };

  const mensagens = [...estado.mensagens, mensagem].slice(-MAX_MENSAGENS);
  let { usoFerramentas, pedidosPorHora } = estado;
  if (tipo === "ferramenta") {
    const nome = mensagem.ferramenta as string;
    usoFerramentas = { ...usoFerramentas, [nome]: (usoFerramentas[nome] ?? 0) + 1 };
  }
  if (tipo === "usuario") {
    const h = Number.parseInt(hora.slice(0, 2), 10);
    if (h >= 0 && h < 24) {
      pedidosPorHora = pedidosPorHora.map((n, i) => (i === h ? n + 1 : n));
    }
  }
  return { ...estado, mensagens, usoFerramentas, pedidosPorHora, proximoId: estado.proximoId + 1 };
}

/** Recebe os eventos do Jarvis e monta o que o painel mostra. Função pura: fácil de testar. */
export function reduzir(estado: EstadoPainel, acao: Acao): EstadoPainel {
  if (acao.tipo === "conexao") return { ...estado, conexao: acao.conexao };
  if (acao.tipo === "limpar") return { ...estadoInicial, conexao: estado.conexao };

  const evento = acao.evento;
  switch (evento.tipo) {
    case "estado":
      return {
        ...estado,
        estado: String(evento.estado ?? estado.estado),
        textoEstado: String(evento.texto ?? evento.estado ?? estado.textoEstado),
      };
    case "telemetria": {
      const { tipo: _tipo, hora: _hora, ...dados } = evento as Evento & Telemetria;
      const telemetria: Telemetria = {
        cpu: Number(dados.cpu) || 0,
        ram_usada: Number(dados.ram_usada) || 0,
        ram_total: Number(dados.ram_total) || 0,
        gpu: dados.gpu ?? null,
      };
      const ponto: Ponto = { cpu: telemetria.cpu, gpu: telemetria.gpu ? telemetria.gpu.uso : null };
      return {
        ...estado,
        telemetria,
        historicoTelemetria: [...estado.historicoTelemetria, ponto].slice(-MAX_PONTOS),
      };
    }
    case "timers":
      return { ...estado, timers: Array.isArray(evento.lista) ? (evento.lista as Timer[]) : [] };
    default:
      if (TIPOS_DE_MENSAGEM.includes(evento.tipo as TipoMensagem)) return adicionarMensagem(estado, evento);
      return estado; // eventos que o painel não usa (gestos, holograma...): ignora
  }
}

/** As N ferramentas mais usadas, da mais para a menos usada. */
export function ferramentasMaisUsadas(uso: Record<string, number>, n = 6): [string, number][] {
  return Object.entries(uso)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, n);
}
