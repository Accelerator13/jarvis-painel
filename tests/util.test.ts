import { aleatorioComSemente, formatarMinutos, historicoDeDemonstracao, resumirHistorico } from "../src/estado/historico";
import { escolherModo } from "../src/fontes/escolher";
import { idiomaInicial } from "../src/i18n";
import type { DiaHistorico } from "../src/tipos";
import { comandoDeTimer, formatarDuracao, progressoDoTimer } from "../src/util/tempo";

describe("tempo", () => {
  it("formata durações", () => {
    expect(formatarDuracao(0)).toBe("00:00");
    expect(formatarDuracao(754)).toBe("12:34");
    expect(formatarDuracao(3725)).toBe("1:02:05");
    expect(formatarDuracao(-5)).toBe("00:00");
    expect(formatarDuracao(59.2)).toBe("01:00");
  });

  it("calcula o progresso do timer", () => {
    expect(progressoDoTimer(1060, 120, 1000_000)).toEqual({ falta: 60, fracao: 0.5 });
    expect(progressoDoTimer(900, 120, 1000_000)).toEqual({ falta: 0, fracao: 1 });
  });

  it("monta o comando que o Jarvis entende", () => {
    expect(comandoDeTimer(10, " macarrão ")).toBe("timer de 10 minutos para macarrão");
    expect(comandoDeTimer(1, "")).toBe("timer de 1 minuto");
    expect(comandoDeTimer(0, "")).toBe("timer de 1 minuto");
  });
});

describe("escolherModo", () => {
  it("é ao vivo quando aberto pelo próprio PC", () => {
    expect(escolherModo({ hostname: "127.0.0.1", search: "" })).toBe("aovivo");
    expect(escolherModo({ hostname: "localhost", search: "" })).toBe("aovivo");
  });
  it("é demonstração na internet", () => {
    expect(escolherModo({ hostname: "accelerator13.github.io", search: "" })).toBe("demo");
  });
  it("respeita ?modo=", () => {
    expect(escolherModo({ hostname: "127.0.0.1", search: "?modo=demo" })).toBe("demo");
    expect(escolherModo({ hostname: "exemplo.com", search: "?modo=aovivo" })).toBe("aovivo");
  });
});

describe("histórico", () => {
  const dias: DiaHistorico[] = [
    { dia: "2026-12-20", pedidos: 1, foco: 0, ferramentas: { clima: 1 }, horas: { "09": 1 } },
    { dia: "2026-12-21", pedidos: 3, foco: 0, ferramentas: { clima: 2, timer: 1 }, horas: { "21": 3 } },
    { dia: "2026-12-22", pedidos: 2, foco: 0, ferramentas: {}, horas: { "21": 1, "xx": 9 } },
  ];

  it("resume os últimos N dias", () => {
    const r = resumirHistorico(dias, 2);
    expect(r).toMatchObject({ pedidos: 5, acoes: 3, tipos: 2, ferramentas: { clima: 2, timer: 1 } });
    expect(r.porDia).toEqual([{ dia: "2026-12-21", pedidos: 3 }, { dia: "2026-12-22", pedidos: 2 }]);
    expect(r.porHora[21]).toBe(4);
    expect(r.porHora.reduce((a, b) => a + b, 0)).toBe(4);
  });

  it("gera sempre o mesmo histórico de demonstração", () => {
    const a = historicoDeDemonstracao(new Date(2026, 11, 22));
    const b = historicoDeDemonstracao(new Date(2026, 11, 22));
    expect(a).toEqual(b);
    expect(a).toHaveLength(30);
    expect(a.at(-1)?.dia).toBe("2026-12-22");
    expect(a.every((d) => d.pedidos === Object.values(d.horas).reduce((x, y) => x + y, 0))).toBe(true);
    const acoes = a.reduce((t, d) => t + Object.values(d.ferramentas).reduce((x, y) => x + y, 0), 0);
    const pedidos = a.reduce((t, d) => t + d.pedidos, 0);
    expect(acoes).toBeLessThan(pedidos);
    const sorte = aleatorioComSemente(1);
    expect(sorte()).toBeGreaterThanOrEqual(0);
  });
});

describe("idiomaInicial", () => {
  it("usa ?lang, depois o salvo, depois o navegador", () => {
    expect(idiomaInicial({ search: "?lang=en" }, "pt-BR", "pt")).toBe("en");
    expect(idiomaInicial({ search: "" }, "en-US", "pt")).toBe("pt");
    expect(idiomaInicial({ search: "" }, "en-US", null)).toBe("en");
    expect(idiomaInicial({ search: "" }, "pt-BR", null)).toBe("pt");
  });
});

describe("tempo de foco e jogo", () => {
  it("soma foco e jogos por dia e por jogo", () => {
    const r = resumirHistorico(
      [
        { dia: "2026-12-21", pedidos: 1, foco: 30, ferramentas: {}, horas: {}, jogos: { LoL: 60, CS2: 20 } },
        { dia: "2026-12-22", pedidos: 1, foco: 0, ferramentas: {}, horas: {} },
      ],
      7,
    );
    expect(r.tempo).toEqual([
      { dia: "2026-12-21", foco: 30, jogo: 80 },
      { dia: "2026-12-22", foco: 0, jogo: 0 },
    ]);
    expect(r.jogos).toEqual({ LoL: 60, CS2: 20 });
  });

  it("formata minutos", () => {
    expect(formatarMinutos(40)).toBe("40 min");
    expect(formatarMinutos(95)).toBe("1h35");
    expect(formatarMinutos(120)).toBe("2h");
  });

  it("a demonstração tem jogo em todo dia", () => {
    expect(historicoDeDemonstracao(new Date(2026, 11, 22)).every((d) => (d.jogos?.["League of Legends"] ?? 0) > 0)).toBe(true);
  });
});
