import { estadoInicial, ferramentasMaisUsadas, MAX_MENSAGENS, MAX_PONTOS, reduzir, type EstadoPainel } from "../src/estado/painel";
import type { Evento } from "../src/tipos";

const aplicar = (eventos: Evento[], inicio: EstadoPainel = estadoInicial) =>
  eventos.reduce((estado, evento) => reduzir(estado, { tipo: "evento", evento }), inicio);

describe("reduzir", () => {
  it("guarda o estado do Jarvis com o texto", () => {
    const estado = aplicar([{ tipo: "estado", estado: "ouvindo", texto: "Ouvindo" }]);
    expect(estado.estado).toBe("ouvindo");
    expect(estado.textoEstado).toBe("Ouvindo");
  });

  it("monta a conversa e conta ferramentas e pedidos por hora", () => {
    const estado = aplicar([
      { tipo: "usuario", texto: "que horas são?", hora: "20:14:01" },
      { tipo: "ferramenta", nome: "data_e_hora", resultado: "20:14", hora: "20:14:02" },
      { tipo: "resposta", texto: "São 20h14.", hora: "20:14:03" },
      { tipo: "ferramenta", nome: "data_e_hora", resultado: "20:15", hora: "20:15:00" },
    ]);
    expect(estado.mensagens.map((m) => m.tipo)).toEqual(["usuario", "ferramenta", "resposta", "ferramenta"]);
    expect(estado.mensagens[1]).toMatchObject({ ferramenta: "data_e_hora", texto: "20:14" });
    expect(estado.usoFerramentas).toEqual({ data_e_hora: 2 });
    expect(estado.pedidosPorHora[20]).toBe(1);
    expect(new Set(estado.mensagens.map((m) => m.id)).size).toBe(4);
  });

  it("guarda a telemetria e só os últimos pontos", () => {
    const eventos: Evento[] = Array.from({ length: MAX_PONTOS + 5 }, (_, i) => ({
      tipo: "telemetria",
      cpu: i,
      ram_usada: 8,
      ram_total: 16,
      gpu: i % 2 ? null : { nome: "RTX 3060", uso: 50, temp: 60, vram_usada: 2, vram_total: 12 },
    }));
    const estado = aplicar(eventos);
    expect(estado.historicoTelemetria).toHaveLength(MAX_PONTOS);
    expect(estado.telemetria?.cpu).toBe(MAX_PONTOS + 4);
    expect(estado.historicoTelemetria.at(-1)).toEqual({ cpu: MAX_PONTOS + 4, gpu: 50 });
    expect(estado.historicoTelemetria.at(-2)?.gpu).toBeNull();
  });

  it("troca a lista de timers inteira", () => {
    const um = aplicar([{ tipo: "timers", lista: [{ id: 1, nome: "café", fim: 100, total: 60 }] }]);
    expect(um.timers).toHaveLength(1);
    expect(aplicar([{ tipo: "timers", lista: [] }], um).timers).toEqual([]);
  });

  it("não guarda mais mensagens que o limite", () => {
    const eventos: Evento[] = Array.from({ length: MAX_MENSAGENS + 10 }, (_, i) => ({ tipo: "resposta", texto: `r${i}` }));
    const estado = aplicar(eventos);
    expect(estado.mensagens).toHaveLength(MAX_MENSAGENS);
    expect(estado.mensagens.at(-1)?.texto).toBe(`r${MAX_MENSAGENS + 9}`);
  });

  it("ignora eventos que o painel não usa", () => {
    expect(aplicar([{ tipo: "gestos", ligado: true }])).toEqual(estadoInicial);
  });

  it("muda a conexão e limpa mantendo a conexão", () => {
    const online = reduzir(aplicar([{ tipo: "resposta", texto: "oi" }]), { tipo: "conexao", conexao: "online" });
    const limpo = reduzir(online, { tipo: "limpar" });
    expect(limpo.conexao).toBe("online");
    expect(limpo.mensagens).toEqual([]);
  });
});

describe("ferramentasMaisUsadas", () => {
  it("ordena pela mais usada e desempata pelo nome", () => {
    expect(ferramentasMaisUsadas({ clima: 2, abrir: 5, timer: 2, musica: 1 }, 3)).toEqual([
      ["abrir", 5],
      ["clima", 2],
      ["timer", 2],
    ]);
  });
});
