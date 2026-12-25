import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";

export type Idioma = "pt" | "en";

const TEXTOS = {
  pt: {
    subtitulo: "Painel de controle",
    "conexao.conectando": "Conectando…",
    "conexao.online": "Ao vivo",
    "conexao.offline": "Desconectado",
    "conexao.demo": "Demonstração",
    faixaDemo: "Modo demonstração com dados simulados. Com o Jarvis aberto, este painel mostra tudo ao vivo em",
    faixaOffline: "Sem conexão com o Jarvis. Ele está aberto? Tentando de novo…",
    sistemas: "Sistemas",
    tempGpu: "Temp. GPU",
    cpu2min: "CPU nos últimos 2 min",
    gpu2min: "GPU nos últimos 2 min",
    coletando: "Coletando dados…",
    timers: "Timers",
    cancelarTodos: "Cancelar todos",
    semTimers: "Nenhum timer rodando.",
    minutos: "Minutos",
    paraQue: "Para quê",
    paraQueExemplo: "macarrão",
    criar: "Criar",
    erroJarvis: "Não consegui falar com o Jarvis.",
    conversa: "Conversa",
    filtroTudo: "Tudo",
    filtroConversa: "Conversa",
    filtroFerramentas: "Ferramentas",
    filtrar: "Filtrar mensagens",
    buscar: "Buscar na conversa…",
    nadaEncontrado: "Nada encontrado.",
    aguardando: "Aguardando o primeiro pedido…",
    comando: "Digite um comando para o Jarvis…",
    comandoRotulo: "Comando para o Jarvis",
    desconectado: "Jarvis desconectado",
    enviar: "Enviar",
    estatisticas: "Estatísticas",
    periodo: "Período",
    sessao: "Sessão",
    dias7: "7 dias",
    dias30: "30 dias",
    pedidos: "Pedidos",
    acoes: "Ações",
    tipos: "Tipos",
    maisUsadas: "Ferramentas mais usadas",
    nenhumaAcao: "Nenhuma ação ainda.",
    porHora: "Pedidos por hora",
    porDia: "Pedidos por dia",
    tempoPorDia: "Foco e jogo por dia",
    foco: "Foco",
    jogo: "Jogo",
    maisJogado: "Mais jogado",
    semHistorico: "Sem histórico ainda.",
    acoesRapidas: "Ações rápidas",
    chegueiEmCasa: "Cheguei em casa",
    resumoDoDia: "Resumo do dia",
    diagnostico: "Diagnóstico",
    holograma: "Holograma",
    musica: "Música",
    anterior: "Anterior",
    tocarPausar: "Tocar / pausar",
    proxima: "Próxima",
    volume: "Volume",
    aplicar: "Aplicar",
    mudo: "Mudo",
    protocolos: "Protocolos",
    responder: "Responder ao Jarvis",
    sim: "Sim",
    nao: "Não",
    enviado: "Enviado:",
    feitoPor: "Feito por",
    conheca: "Conheça o Jarvis",
    idioma: "Idioma",
    "estado.iniciando": "Iniciando",
    "estado.dormindo": "Aguardando \"Jarvis\"",
    "estado.ouvindo": "Ouvindo",
    "estado.pensando": "Pensando",
    "estado.falando": "Respondendo",
  },
  en: {
    subtitulo: "Control panel",
    "conexao.conectando": "Connecting…",
    "conexao.online": "Live",
    "conexao.offline": "Disconnected",
    "conexao.demo": "Demo",
    faixaDemo: "Demo mode with simulated data. With Jarvis running, this dashboard shows everything live at",
    faixaOffline: "No connection to Jarvis. Is it running? Retrying…",
    sistemas: "Systems",
    tempGpu: "GPU temp",
    cpu2min: "CPU over the last 2 min",
    gpu2min: "GPU over the last 2 min",
    coletando: "Collecting data…",
    timers: "Timers",
    cancelarTodos: "Cancel all",
    semTimers: "No timers running.",
    minutos: "Minutes",
    paraQue: "Label",
    paraQueExemplo: "pasta",
    criar: "Create",
    erroJarvis: "Couldn't reach Jarvis.",
    conversa: "Conversation",
    filtroTudo: "All",
    filtroConversa: "Chat",
    filtroFerramentas: "Tools",
    filtrar: "Filter messages",
    buscar: "Search the conversation…",
    nadaEncontrado: "Nothing found.",
    aguardando: "Waiting for the first request…",
    comando: "Type a command for Jarvis…",
    comandoRotulo: "Command for Jarvis",
    desconectado: "Jarvis disconnected",
    enviar: "Send",
    estatisticas: "Statistics",
    periodo: "Period",
    sessao: "Session",
    dias7: "7 days",
    dias30: "30 days",
    pedidos: "Requests",
    acoes: "Actions",
    tipos: "Kinds",
    maisUsadas: "Most used tools",
    nenhumaAcao: "No actions yet.",
    porHora: "Requests by hour",
    porDia: "Requests per day",
    tempoPorDia: "Focus and gaming per day",
    foco: "Focus",
    jogo: "Gaming",
    maisJogado: "Most played",
    semHistorico: "No history yet.",
    acoesRapidas: "Quick actions",
    chegueiEmCasa: "I'm home",
    resumoDoDia: "Daily briefing",
    diagnostico: "Diagnostics",
    holograma: "Hologram",
    musica: "Music",
    anterior: "Previous",
    tocarPausar: "Play / pause",
    proxima: "Next",
    volume: "Volume",
    aplicar: "Apply",
    mudo: "Mute",
    protocolos: "Protocols",
    responder: "Answer Jarvis",
    sim: "Yes",
    nao: "No",
    enviado: "Sent:",
    feitoPor: "Made by",
    conheca: "Meet Jarvis",
    idioma: "Language",
    "estado.iniciando": "Starting",
    "estado.dormindo": "Waiting for \"Jarvis\"",
    "estado.ouvindo": "Listening",
    "estado.pensando": "Thinking",
    "estado.falando": "Speaking",
  },
} as const;

export type Chave = keyof (typeof TEXTOS)["pt"];

const CHAVE_SALVA = "jarvis-painel-idioma";

export function idiomaInicial(local: Pick<Location, "search">, navegador?: string, salvo?: string | null): Idioma {
  const pedido = new URLSearchParams(local.search).get("lang");
  if (pedido === "pt" || pedido === "en") return pedido;
  if (salvo === "pt" || salvo === "en") return salvo;
  return navegador?.toLowerCase().startsWith("pt") || !navegador ? "pt" : "en";
}

function lerSalvo(): string | null {
  try {
    return localStorage.getItem(CHAVE_SALVA);
  } catch {
    return null;
  }
}

interface Contexto {
  idioma: Idioma;
  trocar: (idioma: Idioma) => void;
  t: (chave: Chave) => string;
}

const IdiomaContexto = createContext<Contexto>({ idioma: "pt", trocar: () => {}, t: (c) => TEXTOS.pt[c] });

export function ProvedorDeIdioma({ children, inicial }: { children: ReactNode; inicial?: Idioma }) {
  const [idioma, setIdioma] = useState<Idioma>(
    () => inicial ?? idiomaInicial(window.location, navigator.language, lerSalvo()),
  );
  const trocar = useCallback((novo: Idioma) => {
    setIdioma(novo);
    document.documentElement.lang = novo === "pt" ? "pt-BR" : "en";
    try {
      localStorage.setItem(CHAVE_SALVA, novo);
    } catch {
      // navegador sem armazenamento: só não lembra da escolha
    }
  }, []);
  const valor = useMemo(() => ({ idioma, trocar, t: (c: Chave) => TEXTOS[idioma][c] }), [idioma, trocar]);
  return <IdiomaContexto.Provider value={valor}>{children}</IdiomaContexto.Provider>;
}

export const useIdioma = () => useContext(IdiomaContexto);
