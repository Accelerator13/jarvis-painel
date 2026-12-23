import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "../src/App";
import { ProvedorDeIdioma } from "../src/i18n";
import type { Conexao, DiaHistorico, Evento, Fonte, Protocolo } from "../src/tipos";

class FonteDeTeste implements Fonte {
  readonly modo: "aovivo" | "demo";
  emitir: (e: Evento) => void = () => {};
  conectar: (c: Conexao) => void = () => {};
  enviados: string[] = [];
  parada = false;
  constructor(modo: "aovivo" | "demo" = "aovivo") {
    this.modo = modo;
  }
  iniciar(aoEvento: (e: Evento) => void, aoConectar: (c: Conexao) => void) {
    this.emitir = aoEvento;
    this.conectar = aoConectar;
    aoConectar(this.modo === "demo" ? "demo" : "online");
  }
  parar() {
    this.parada = true;
  }
  async enviar(texto: string) {
    this.enviados.push(texto);
  }
  dias: DiaHistorico[] = [];
  lista: Protocolo[] = [];
  async historico() {
    return this.dias;
  }
  async protocolos() {
    return this.lista;
  }
}

const comIdioma = (ui: React.ReactElement) => <ProvedorDeIdioma inicial="pt">{ui}</ProvedorDeIdioma>;

function montar(modo: "aovivo" | "demo" = "aovivo") {
  const fonte = new FonteDeTeste(modo);
  render(comIdioma(<App fonte={fonte} />));
  return fonte;
}

describe("App", () => {
  it("mostra ao vivo, o estado e a conversa que chega", () => {
    const fonte = montar();
    expect(screen.getByText("Ao vivo")).toBeInTheDocument();
    act(() => {
      fonte.emitir({ tipo: "estado", estado: "pensando", texto: "Pensando" });
      fonte.emitir({ tipo: "usuario", texto: "abre o VS Code", hora: "21:00:00" });
      fonte.emitir({ tipo: "ferramenta", nome: "abrir_programa", resultado: "aberto", hora: "21:00:01" });
      fonte.emitir({ tipo: "resposta", texto: "VS Code aberto.", hora: "21:00:02" });
    });
    expect(screen.getByText("Pensando")).toBeInTheDocument();
    expect(screen.getByText("abre o VS Code")).toBeInTheDocument();
    expect(screen.getByText("VS Code aberto.")).toBeInTheDocument();
    const stats = screen.getByRole("region", { name: "Estatísticas" });
    expect(within(stats).getByText("abrir programa")).toBeInTheDocument();
  });

  it("filtra e busca na conversa", async () => {
    const usuario = userEvent.setup();
    const fonte = montar();
    act(() => {
      fonte.emitir({ tipo: "usuario", texto: "vai chover?" });
      fonte.emitir({ tipo: "ferramenta", nome: "clima", resultado: "60% de chuva" });
      fonte.emitir({ tipo: "resposta", texto: "Leve guarda-chuva." });
    });
    await usuario.click(screen.getByRole("button", { name: "Ferramentas" }));
    expect(screen.queryByText("vai chover?")).not.toBeInTheDocument();
    expect(screen.getByText("60% de chuva")).toBeInTheDocument();
    await usuario.click(screen.getByRole("button", { name: "Tudo" }));
    await usuario.type(screen.getByLabelText("Buscar na conversa…"), "guarda");
    expect(screen.getByText("Leve guarda-chuva.")).toBeInTheDocument();
    expect(screen.queryByText("vai chover?")).not.toBeInTheDocument();
  });

  it("envia comandos digitados", async () => {
    const usuario = userEvent.setup();
    const fonte = montar();
    await usuario.type(screen.getByLabelText("Comando para o Jarvis"), "que horas são?{Enter}");
    expect(fonte.enviados).toEqual(["que horas são?"]);
    expect(screen.getByLabelText("Comando para o Jarvis")).toHaveValue("");
  });

  it("cria timer pelo formulário com o comando de voz", async () => {
    const usuario = userEvent.setup();
    const fonte = montar();
    const minutos = screen.getByLabelText("Minutos");
    await usuario.clear(minutos);
    await usuario.type(minutos, "15");
    await usuario.type(screen.getByLabelText("Para quê"), "pizza");
    await usuario.click(screen.getByRole("button", { name: "Criar" }));
    expect(fonte.enviados).toEqual(["timer de 15 minutos para pizza"]);
  });

  it("mostra timers rodando e cancela todos", async () => {
    const usuario = userEvent.setup();
    const fonte = montar();
    act(() => fonte.emitir({ tipo: "timers", lista: [{ id: 1, nome: "café", fim: Date.now() / 1000 + 300, total: 300 }] }));
    expect(screen.getByText("café")).toBeInTheDocument();
    expect(screen.getByText(/0[45]:\d\d/)).toBeInTheDocument();
    await usuario.click(screen.getByRole("button", { name: "Cancelar todos" }));
    expect(fonte.enviados).toEqual(["cancela os timers"]);
  });

  it("bloqueia o envio quando o Jarvis está desconectado", () => {
    const fonte = montar();
    act(() => fonte.conectar("offline"));
    expect(screen.getByRole("alert")).toHaveTextContent("Sem conexão");
    expect(screen.getByLabelText("Comando para o Jarvis")).toBeDisabled();
  });

  it("explica o modo demonstração", () => {
    montar("demo");
    expect(screen.getByText("Demonstração")).toBeInTheDocument();
    expect(screen.getByText(/dados simulados/)).toBeInTheDocument();
  });

  it("para a fonte ao desmontar", () => {
    const fonte = new FonteDeTeste();
    const { unmount } = render(comIdioma(<App fonte={fonte} />));
    unmount();
    expect(fonte.parada).toBe(true);
  });
});

describe("App: idiomas, ações e histórico", () => {
  it("troca para inglês", async () => {
    const usuario = userEvent.setup();
    montar();
    await usuario.click(screen.getByRole("button", { name: "EN" }));
    expect(screen.getByText("Live")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Quick actions" })).toBeInTheDocument();
    expect(screen.getByLabelText("Command for Jarvis")).toBeInTheDocument();
  });

  it("os botões mandam os comandos que o Jarvis entende", async () => {
    const usuario = userEvent.setup();
    const fonte = montar();
    await usuario.click(screen.getByRole("button", { name: "Cheguei em casa" }));
    await usuario.click(screen.getByRole("button", { name: "Próxima" }));
    await usuario.click(screen.getByRole("button", { name: "Aplicar" }));
    await usuario.click(screen.getByRole("button", { name: "Sim" }));
    expect(fonte.enviados).toEqual(["cheguei em casa", "próxima música", "coloca o volume em 50%", "sim"]);
    expect(screen.getByText("Enviado: Sim")).toBeInTheDocument();
  });

  it("mostra os protocolos do Jarvis como botões", async () => {
    const usuario = userEvent.setup();
    const fonte = new FonteDeTeste();
    fonte.lista = [{ chave: "noite", nome: "noite" }];
    render(comIdioma(<App fonte={fonte} />));
    await usuario.click(await screen.findByRole("button", { name: "noite" }));
    expect(fonte.enviados).toEqual(["protocolo noite"]);
  });

  it("mostra o histórico de 7 dias", async () => {
    const usuario = userEvent.setup();
    const fonte = new FonteDeTeste();
    fonte.dias = [
      { dia: "2026-12-21", pedidos: 3, foco: 0, ferramentas: { clima: 2 }, horas: { "21": 3 } },
      { dia: "2026-12-22", pedidos: 5, foco: 0, ferramentas: { clima: 1, tocar_musica: 4 }, horas: { "20": 5 } },
    ];
    render(comIdioma(<App fonte={fonte} />));
    const stats = screen.getByRole("region", { name: "Estatísticas" });
    await usuario.click(within(stats).getByRole("button", { name: "7 dias" }));
    expect(await within(stats).findByText("8")).toBeInTheDocument();
    expect(within(stats).getByText("tocar musica")).toBeInTheDocument();
    expect(within(stats).getByRole("img", { name: /Pedidos por dia: 8/ })).toBeInTheDocument();
  });

  it("avisa quando ainda não há histórico", async () => {
    const usuario = userEvent.setup();
    montar();
    const stats = screen.getByRole("region", { name: "Estatísticas" });
    await usuario.click(within(stats).getByRole("button", { name: "30 dias" }));
    expect(within(stats).getByText("Sem histórico ainda.")).toBeInTheDocument();
  });
});
