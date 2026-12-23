import { historicoDeDemonstracao } from "../estado/historico";
import type { Idioma } from "../i18n";
import type { Conexao, DiaHistorico, Evento, Fonte, Protocolo, Timer } from "../tipos";

/** Um "turno" da conversa simulada: o que o usuário diz, a ferramenta que o Jarvis usa e a resposta. */
interface Turno {
  pedido: string;
  ferramenta?: { nome: string; resultado: string };
  resposta: string;
}

export const ROTEIROS: Record<Idioma, Turno[]> = {
  pt: [
    { pedido: "Jarvis, que horas são?", ferramenta: { nome: "data_e_hora", resultado: "20:14" }, resposta: "São 20h14, senhor." },
    {
      pedido: "Vai chover amanhã?",
      ferramenta: { nome: "clima", resultado: "Uberlândia: 24 °C, 60% de chance de chuva" },
      resposta: "Amanhã tem 60% de chance de chuva em Uberlândia. Melhor levar o guarda-chuva.",
    },
    { pedido: "Toca minha playlist de foco", ferramenta: { nome: "tocar_musica", resultado: "Tocando: Foco profundo" }, resposta: "Tocando a playlist Foco profundo." },
    {
      pedido: "Como está o PC?",
      ferramenta: { nome: "diagnostico", resultado: "CPU 18%, GPU 42 °C, tudo normal" },
      resposta: "Todos os sistemas normais, senhor. A GPU está a 42 graus.",
    },
    { pedido: "Abre o VS Code", ferramenta: { nome: "abrir_programa", resultado: "Visual Studio Code aberto" }, resposta: "VS Code aberto. Bom código!" },
    { pedido: "Me lembra de beber água em 30 minutos", ferramenta: { nome: "criar_lembrete", resultado: "Lembrete às 20:45" }, resposta: "Combinado, aviso às 20h45." },
  ],
  en: [
    { pedido: "Jarvis, what time is it?", ferramenta: { nome: "data_e_hora", resultado: "8:14 PM" }, resposta: "It's 8:14 PM, sir." },
    {
      pedido: "Will it rain tomorrow?",
      ferramenta: { nome: "clima", resultado: "Uberlândia: 24 °C, 60% chance of rain" },
      resposta: "There's a 60% chance of rain tomorrow. I'd take an umbrella, sir.",
    },
    { pedido: "Play my focus playlist", ferramenta: { nome: "tocar_musica", resultado: "Playing: Deep Focus" }, resposta: "Playing your Deep Focus playlist." },
    {
      pedido: "How's the PC doing?",
      ferramenta: { nome: "diagnostico", resultado: "CPU 18%, GPU 42 °C, all normal" },
      resposta: "All systems nominal, sir. The GPU is at 42 degrees.",
    },
    { pedido: "Open VS Code", ferramenta: { nome: "abrir_programa", resultado: "Visual Studio Code opened" }, resposta: "VS Code is open. Happy coding!" },
    { pedido: "Remind me to drink water in 30 minutes", ferramenta: { nome: "criar_lembrete", resultado: "Reminder at 8:45 PM" }, resposta: "Done, I'll remind you at 8:45." },
  ],
};

/** Compatibilidade: o roteiro em português. */
export const ROTEIRO = ROTEIROS.pt;

/** Respostas simuladas para os botões de ação rápida (os comandos vão sempre em português, como para o Jarvis). */
const ACOES_DEMO: { padrao: RegExp; ferramenta: string; resposta: Record<Idioma, string>; en?: string }[] = [
  { padrao: /cheguei em casa/i, ferramenta: "cheguei_em_casa", en: "I'm home", resposta: { pt: "Bem-vindo de volta, senhor. Luzes acesas e sua playlist tocando.", en: "Welcome home, sir. Lights on and your playlist is playing." } },
  { padrao: /resumo do dia/i, ferramenta: "resumo_do_dia", en: "Daily briefing", resposta: { pt: "Boa noite! 24 graus em Uberlândia, dois lembretes para amanhã e nenhuma reunião.", en: "Good evening! 24 degrees in Uberlândia, two reminders for tomorrow and no meetings." } },
  { padrao: /diagn[oó]stico/i, ferramenta: "diagnostico", en: "Run diagnostics", resposta: { pt: "Todos os sistemas normais. CPU tranquila e GPU a 42 graus.", en: "All systems nominal. CPU is calm and the GPU is at 42 degrees." } },
  { padrao: /holograma/i, ferramenta: "modo_holograma", en: "Hologram mode", resposta: { pt: "Holograma ativado.", en: "Hologram on." } },
  { padrao: /pausa|continua/i, ferramenta: "controlar_midia", en: "Play / pause the music", resposta: { pt: "Feito.", en: "Done." } },
  { padrao: /pr[oó]xima/i, ferramenta: "controlar_midia", en: "Next track", resposta: { pt: "Próxima música.", en: "Next track." } },
  { padrao: /anterior/i, ferramenta: "controlar_midia", en: "Previous track", resposta: { pt: "Voltando uma música.", en: "Previous track." } },
  { padrao: /volume|silencia/i, ferramenta: "ajustar_volume", resposta: { pt: "Volume ajustado.", en: "Volume set." } },
  { padrao: /^protocolo /i, ferramenta: "executar_protocolo", resposta: { pt: "Protocolo executado, senhor.", en: "Protocol complete, sir." } },
  { padrao: /^(sim|n[aã]o)$/i, ferramenta: "", resposta: { pt: "Entendido.", en: "Understood." } },
];

export const PROTOCOLOS_DEMO: Protocolo[] = [
  { chave: "chegando em casa", nome: "chegando em casa" },
  { chave: "saindo de casa", nome: "saindo de casa" },
  { chave: "noite", nome: "noite" },
  { chave: "trabalho", nome: "trabalho" },
];

const PROTOCOLOS_DEMO_EN: Protocolo[] = [
  { chave: "chegando em casa", nome: "arriving home" },
  { chave: "saindo de casa", nome: "leaving home" },
  { chave: "noite", nome: "night" },
  { chave: "trabalho", nome: "work" },
];

const PEDIDO_DE_TIMER = /timer de (\d+) minutos?(?: para (.+))?/i;

function hora(agora: number): string {
  return new Date(agora).toTimeString().slice(0, 8);
}

export interface OpcoesDemo {
  /** Tempo entre um passo e outro da conversa simulada (ms). */
  passoMs?: number;
  /** De quanto em quanto tempo chega telemetria (ms). */
  telemetriaMs?: number;
  agora?: () => number;
  aleatorio?: () => number;
  /** Idioma da conversa simulada (lido a cada fala, então troca na hora). */
  idioma?: () => Idioma;
}

/** Simulação para quem abre o painel sem o Jarvis (recrutadores, GitHub Pages). */
export class FonteDemo implements Fonte {
  readonly modo = "demo" as const;
  private relogios: ReturnType<typeof setTimeout>[] = [];
  private emitir: (evento: Evento) => void = () => {};
  private turno = 0;
  private cpu = 22;
  private gpu = 35;
  private timers: Timer[] = [];
  private proximoTimer = 1;
  private readonly passoMs: number;
  private readonly telemetriaMs: number;
  private readonly agora: () => number;
  private readonly aleatorio: () => number;
  idioma: () => Idioma;

  constructor(opcoes: OpcoesDemo = {}) {
    this.passoMs = opcoes.passoMs ?? 1400;
    this.telemetriaMs = opcoes.telemetriaMs ?? 2000;
    this.agora = opcoes.agora ?? (() => Date.now());
    this.aleatorio = opcoes.aleatorio ?? Math.random;
    this.idioma = opcoes.idioma ?? (() => "pt");
  }

  async historico(): Promise<DiaHistorico[]> {
    return historicoDeDemonstracao(new Date(this.agora()));
  }

  async protocolos(): Promise<Protocolo[]> {
    return this.idioma() === "en" ? PROTOCOLOS_DEMO_EN : PROTOCOLOS_DEMO;
  }

  /** Em inglês, mostra o pedido do botão em inglês (o Jarvis de verdade recebe sempre em português). */
  private textoDoPedido(texto: string): string {
    if (this.idioma() !== "en") return texto;
    const acao = ACOES_DEMO.find((a) => a.padrao.test(texto));
    if (acao?.en) return acao.en;
    const volume = /volume em (\d+)/i.exec(texto);
    if (volume) return `Set the volume to ${volume[1]}%`;
    const protocolo = /^protocolo (.+)/i.exec(texto);
    if (protocolo) {
      const p = PROTOCOLOS_DEMO_EN.find((x) => x.chave === protocolo[1]);
      return `Run the ${p?.nome ?? protocolo[1]} protocol`;
    }
    if (/^sim$/i.test(texto)) return "Yes";
    if (/^n[aã]o$/i.test(texto)) return "No";
    const timer = /timer de (\d+) minutos?(?: para (.+))?/i.exec(texto);
    if (timer) return `Set a ${timer[1]}-minute timer${timer[2] ? ` for ${timer[2]}` : ""}`;
    if (/cancela/i.test(texto) && /timer/i.test(texto)) return "Cancel the timers";
    return texto;
  }

  private em(pt: string, en: string) {
    return this.idioma() === "en" ? en : pt;
  }

  iniciar(aoEvento: (evento: Evento) => void, aoConectar: (conexao: Conexao) => void): void {
    this.parar();
    this.emitir = aoEvento;
    aoConectar("demo");
    this.estado("dormindo", this.em("Aguardando \"Jarvis\"", "Waiting for \"Jarvis\""));
    this.telemetria();
    this.relogios.push(setInterval(() => this.telemetria(), this.telemetriaMs));
    this.relogios.push(setInterval(() => this.verificarTimers(), 1000));
    // um timer já rodando, para o painel não começar vazio
    this.criarTimer(5, this.em("café", "coffee"));
    this.agendarTurno(this.passoMs);
  }

  parar(): void {
    this.relogios.forEach((r) => clearTimeout(r));
    this.relogios = [];
  }

  async enviar(texto: string): Promise<void> {
    const limpo = texto.trim();
    if (!limpo) return;
    this.emitir({ tipo: "usuario", texto: this.textoDoPedido(limpo), hora: hora(this.agora()) });
    const timer = PEDIDO_DE_TIMER.exec(limpo);
    if (timer) {
      const minutos = Number(timer[1]);
      const nome = (timer[2] ?? "").trim() || `timer ${this.proximoTimer}`;
      this.criarTimer(minutos, nome);
      this.ferramenta("criar_timer", `Timer de ${minutos} min (${nome})`);
      this.resposta(
        this.em(
          `Timer de ${minutos} ${minutos === 1 ? "minuto" : "minutos"} para ${nome}, senhor.`,
          `${minutos}-minute timer for ${nome}, sir.`,
        ),
      );
      return;
    }
    if (/cancela/i.test(limpo) && /timer/i.test(limpo)) {
      const quantos = this.timers.length;
      this.timers = [];
      this.publicarTimers();
      this.ferramenta("cancelar_timer", `${quantos} cancelado(s)`);
      this.resposta(quantos ? this.em("Timers cancelados.", "Timers cancelled.") : this.em("Não há nenhum timer rodando.", "No timers running."));
      return;
    }
    const acao = ACOES_DEMO.find((a) => a.padrao.test(limpo));
    if (acao) {
      if (acao.ferramenta) this.ferramenta(acao.ferramenta, this.em("(simulado)", "(simulated)"));
      this.resposta(acao.resposta[this.idioma()]);
      return;
    }
    this.resposta(
      this.em(
        "Este é o modo demonstração: abra o painel pelo Jarvis para eu fazer isso de verdade, senhor.",
        "This is demo mode: open the dashboard from Jarvis and I'll do it for real, sir.",
      ),
    );
  }

  // ---------- simulação ----------

  private agendar(ms: number, acao: () => void) {
    this.relogios.push(setTimeout(acao, ms));
  }

  private agendarTurno(espera: number) {
    this.agendar(espera, () => {
      const roteiro = ROTEIROS[this.idioma()];
      const turno = roteiro[this.turno % roteiro.length];
      this.turno += 1;
      this.estado("ouvindo", this.em("Ouvindo", "Listening"));
      this.agendar(this.passoMs, () => {
        this.emitir({ tipo: "usuario", texto: turno.pedido, hora: hora(this.agora()) });
        this.estado("pensando", this.em("Pensando", "Thinking"));
        this.agendar(this.passoMs, () => {
          if (turno.ferramenta) this.ferramenta(turno.ferramenta.nome, turno.ferramenta.resultado);
          this.estado("falando", this.em("Respondendo", "Speaking"));
          this.resposta(turno.resposta);
          this.agendar(this.passoMs * 2, () => {
            this.estado("dormindo", this.em("Aguardando \"Jarvis\"", "Waiting for \"Jarvis\""));
            this.agendarTurno(this.passoMs * 4);
          });
        });
      });
    });
  }

  private estado(estado: string, texto: string) {
    this.emitir({ tipo: "estado", estado, texto, hora: hora(this.agora()) });
  }

  private ferramenta(nome: string, resultado: string) {
    this.emitir({ tipo: "ferramenta", nome, resultado, argumentos: {}, hora: hora(this.agora()) });
  }

  private resposta(texto: string) {
    this.emitir({ tipo: "resposta", texto, hora: hora(this.agora()) });
  }

  private andar(valor: number, min: number, max: number, passo: number) {
    const novo = valor + (this.aleatorio() - 0.5) * 2 * passo;
    return Math.min(max, Math.max(min, novo));
  }

  private telemetria() {
    this.cpu = this.andar(this.cpu, 5, 85, 7);
    this.gpu = this.andar(this.gpu, 3, 95, 9);
    this.emitir({
      tipo: "telemetria",
      hora: hora(this.agora()),
      cpu: Math.round(this.cpu * 10) / 10,
      ram_usada: 11.4 + this.aleatorio() * 0.6,
      ram_total: 31.3,
      gpu: { nome: "RTX 3060", uso: Math.round(this.gpu), temp: 38 + Math.round(this.gpu / 6), vram_usada: 6.1, vram_total: 12 },
    });
  }

  private criarTimer(minutos: number, nome: string) {
    const total = minutos * 60;
    this.timers = [...this.timers, { id: this.proximoTimer++, nome, total, fim: this.agora() / 1000 + total }];
    this.publicarTimers();
  }

  private verificarTimers() {
    const agora = this.agora() / 1000;
    const acabaram = this.timers.filter((t) => t.fim <= agora);
    if (!acabaram.length) return;
    this.timers = this.timers.filter((t) => t.fim > agora);
    this.publicarTimers();
    acabaram.forEach((t) =>
      this.emitir({ tipo: "aviso", texto: this.em(`⏰ Timer "${t.nome}" acabou!`, `⏰ Timer "${t.nome}" is done!`), hora: hora(this.agora()) }),
    );
  }

  private publicarTimers() {
    this.emitir({ tipo: "timers", lista: this.timers, hora: hora(this.agora()) });
  }
}
