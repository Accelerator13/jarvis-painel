import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "../src/App";
import type { Conexao, Evento, Fonte } from "../src/tipos";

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
}

function montar(modo: "aovivo" | "demo" = "aovivo") {
  const fonte = new FonteDeTeste(modo);
  render(<App fonte={fonte} />);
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
    const stats = screen.getByRole("region", { name: "Nesta sessão" });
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
    await usuario.type(screen.getByLabelText("Buscar na conversa"), "guarda");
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
    const { unmount } = render(<App fonte={fonte} />);
    unmount();
    expect(fonte.parada).toBe(true);
  });
});
