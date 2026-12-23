import { escolherModo } from "../src/fontes/escolher";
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
