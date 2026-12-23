import { FonteAoVivo } from "../src/fontes/aovivo";
import { FonteDemo, ROTEIRO } from "../src/fontes/demo";
import type { Conexao, Evento } from "../src/tipos";

describe("FonteDemo", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  function iniciar() {
    let agora = 1_700_000_000_000;
    vi.setSystemTime(agora);
    const eventos: Evento[] = [];
    const conexoes: Conexao[] = [];
    const fonte = new FonteDemo({ passoMs: 100, telemetriaMs: 500, agora: () => (agora = Date.now()), aleatorio: () => 0.5 });
    fonte.iniciar((e) => eventos.push(e), (c) => conexoes.push(c));
    return { fonte, eventos, conexoes };
  }

  it("começa com telemetria e um timer, em modo demonstração", () => {
    const { eventos, conexoes, fonte } = iniciar();
    expect(conexoes).toEqual(["demo"]);
    expect(eventos.some((e) => e.tipo === "telemetria")).toBe(true);
    const timers = eventos.filter((e) => e.tipo === "timers").at(-1) as Extract<Evento, { tipo: "timers" }>;
    expect(timers.lista).toHaveLength(1);
    fonte.parar();
  });

  it("encena a conversa do roteiro", () => {
    const { eventos, fonte } = iniciar();
    vi.advanceTimersByTime(1000);
    const pedido = eventos.find((e) => e.tipo === "usuario");
    expect(pedido).toMatchObject({ texto: ROTEIRO[0].pedido });
    expect(eventos.some((e) => e.tipo === "resposta" && e.texto === ROTEIRO[0].resposta)).toBe(true);
    fonte.parar();
  });

  it("cria e cancela timers pelo comando", async () => {
    const { eventos, fonte } = iniciar();
    await fonte.enviar("timer de 2 minutos para o bolo");
    const ultimo = () => eventos.filter((e) => e.tipo === "timers").at(-1) as Extract<Evento, { tipo: "timers" }>;
    expect(ultimo().lista.map((t) => t.nome)).toEqual(["café", "o bolo"]);
    await fonte.enviar("cancela os timers");
    expect(ultimo().lista).toEqual([]);
    fonte.parar();
  });

  it("avisa quando o timer acaba", async () => {
    const { eventos, fonte } = iniciar();
    await fonte.enviar("timer de 1 minuto para teste");
    vi.advanceTimersByTime(61_000);
    expect(eventos.some((e) => e.tipo === "aviso" && String(e.texto).includes("teste"))).toBe(true);
    fonte.parar();
  });

  it("explica que é demonstração para outros comandos", async () => {
    const { eventos, fonte } = iniciar();
    await fonte.enviar("desliga o PC");
    expect(String((eventos.at(-1) as { texto: string }).texto)).toMatch(/demonstração/);
    fonte.parar();
  });

  it("para de emitir depois de parar", () => {
    const { eventos, fonte } = iniciar();
    fonte.parar();
    const antes = eventos.length;
    vi.advanceTimersByTime(10_000);
    expect(eventos.length).toBe(antes);
  });
});

class EventSourceFalso {
  static ultima: EventSourceFalso;
  onopen: (() => void) | null = null;
  onerror: (() => void) | null = null;
  onmessage: ((m: MessageEvent<string>) => void) | null = null;
  fechada = false;
  constructor(public url: string) {
    EventSourceFalso.ultima = this;
  }
  close() {
    this.fechada = true;
  }
}

describe("FonteAoVivo", () => {
  beforeEach(() => vi.stubGlobal("EventSource", EventSourceFalso));
  afterEach(() => vi.unstubAllGlobals());

  it("lê os eventos do /eventos e acompanha a conexão", () => {
    const eventos: Evento[] = [];
    const conexoes: Conexao[] = [];
    const fonte = new FonteAoVivo();
    fonte.iniciar((e) => eventos.push(e), (c) => conexoes.push(c));
    const origem = EventSourceFalso.ultima;
    expect(origem.url).toBe("/eventos");
    origem.onopen?.();
    origem.onmessage?.({ data: '{"tipo":"resposta","texto":"Olá"}' } as MessageEvent<string>);
    origem.onmessage?.({ data: "não é json" } as MessageEvent<string>);
    origem.onerror?.();
    expect(eventos).toEqual([{ tipo: "resposta", texto: "Olá" }]);
    expect(conexoes).toEqual(["conectando", "online", "offline"]);
    fonte.parar();
    expect(origem.fechada).toBe(true);
  });

  it("manda comandos pelo /comando", async () => {
    const chamado = vi.fn().mockResolvedValue({ ok: true, status: 204 });
    vi.stubGlobal("fetch", chamado);
    await new FonteAoVivo().enviar("timer de 5 minutos");
    expect(chamado).toHaveBeenCalledWith("/comando", expect.objectContaining({ method: "POST", body: '{"texto":"timer de 5 minutos"}' }));
  });

  it("avisa se o Jarvis recusar o comando", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, status: 403 }));
    await expect(new FonteAoVivo().enviar("oi")).rejects.toThrow("403");
  });
});
