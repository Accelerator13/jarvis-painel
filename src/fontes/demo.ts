import type { Conexao, Evento, Fonte, Timer } from "../tipos";

/** Um "turno" da conversa simulada: o que o usuário diz, a ferramenta que o Jarvis usa e a resposta. */
interface Turno {
  pedido: string;
  ferramenta?: { nome: string; resultado: string };
  resposta: string;
}

export const ROTEIRO: Turno[] = [
  { pedido: "Jarvis, que horas são?", ferramenta: { nome: "data_e_hora", resultado: "20:14" }, resposta: "São 20h14, senhor." },
  {
    pedido: "Vai chover amanhã?",
    ferramenta: { nome: "clima", resultado: "Uberlândia: 24 °C, 60% de chance de chuva" },
    resposta: "Amanhã tem 60% de chance de chuva em Uberlândia. Melhor levar o guarda-chuva.",
  },
  {
    pedido: "Toca minha playlist de foco",
    ferramenta: { nome: "tocar_musica", resultado: "Tocando: Foco profundo" },
    resposta: "Tocando a playlist Foco profundo.",
  },
  {
    pedido: "Como está o PC?",
    ferramenta: { nome: "diagnostico", resultado: "CPU 18%, GPU 42 °C, tudo normal" },
    resposta: "Todos os sistemas normais, senhor. A GPU está a 42 graus.",
  },
  {
    pedido: "Abre o VS Code",
    ferramenta: { nome: "abrir_programa", resultado: "Visual Studio Code aberto" },
    resposta: "VS Code aberto. Bom código!",
  },
  {
    pedido: "Me lembra de beber água em 30 minutos",
    ferramenta: { nome: "criar_lembrete", resultado: "Lembrete às 20:45" },
    resposta: "Combinado, aviso às 20h45.",
  },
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

  constructor(opcoes: OpcoesDemo = {}) {
    this.passoMs = opcoes.passoMs ?? 1400;
    this.telemetriaMs = opcoes.telemetriaMs ?? 2000;
    this.agora = opcoes.agora ?? (() => Date.now());
    this.aleatorio = opcoes.aleatorio ?? Math.random;
  }

  iniciar(aoEvento: (evento: Evento) => void, aoConectar: (conexao: Conexao) => void): void {
    this.parar();
    this.emitir = aoEvento;
    aoConectar("demo");
    this.estado("dormindo", "Aguardando \"Jarvis\"");
    this.telemetria();
    this.relogios.push(setInterval(() => this.telemetria(), this.telemetriaMs));
    this.relogios.push(setInterval(() => this.verificarTimers(), 1000));
    // um timer já rodando, para o painel não começar vazio
    this.criarTimer(5, "café");
    this.agendarTurno(this.passoMs);
  }

  parar(): void {
    this.relogios.forEach((r) => clearTimeout(r));
    this.relogios = [];
  }

  async enviar(texto: string): Promise<void> {
    const limpo = texto.trim();
    if (!limpo) return;
    this.emitir({ tipo: "usuario", texto: limpo, hora: hora(this.agora()) });
    const timer = PEDIDO_DE_TIMER.exec(limpo);
    if (timer) {
      const minutos = Number(timer[1]);
      const nome = (timer[2] ?? "").trim() || `timer ${this.proximoTimer}`;
      this.criarTimer(minutos, nome);
      this.ferramenta("criar_timer", `Timer de ${minutos} min (${nome})`);
      this.resposta(`Timer de ${minutos} ${minutos === 1 ? "minuto" : "minutos"} para ${nome}, senhor.`);
      return;
    }
    if (/cancela/i.test(limpo) && /timer/i.test(limpo)) {
      const quantos = this.timers.length;
      this.timers = [];
      this.publicarTimers();
      this.ferramenta("cancelar_timer", `${quantos} cancelado(s)`);
      this.resposta(quantos ? "Timers cancelados." : "Não há nenhum timer rodando.");
      return;
    }
    this.resposta("Este é o modo demonstração: abra o painel pelo Jarvis para eu fazer isso de verdade, senhor.");
  }

  // ---------- simulação ----------

  private agendar(ms: number, acao: () => void) {
    this.relogios.push(setTimeout(acao, ms));
  }

  private agendarTurno(espera: number) {
    this.agendar(espera, () => {
      const turno = ROTEIRO[this.turno % ROTEIRO.length];
      this.turno += 1;
      this.estado("ouvindo", "Ouvindo");
      this.agendar(this.passoMs, () => {
        this.emitir({ tipo: "usuario", texto: turno.pedido, hora: hora(this.agora()) });
        this.estado("pensando", "Pensando");
        this.agendar(this.passoMs, () => {
          if (turno.ferramenta) this.ferramenta(turno.ferramenta.nome, turno.ferramenta.resultado);
          this.estado("falando", "Respondendo");
          this.resposta(turno.resposta);
          this.agendar(this.passoMs * 2, () => {
            this.estado("dormindo", "Aguardando \"Jarvis\"");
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
    acabaram.forEach((t) => this.emitir({ tipo: "aviso", texto: `⏰ Timer "${t.nome}" acabou!`, hora: hora(this.agora()) }));
  }

  private publicarTimers() {
    this.emitir({ tipo: "timers", lista: this.timers, hora: hora(this.agora()) });
  }
}
