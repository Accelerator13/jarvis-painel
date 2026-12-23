import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import type { Mensagem, TipoMensagem } from "../tipos";

type Filtro = "tudo" | "conversa" | "ferramentas";

const FILTROS: { id: Filtro; nome: string }[] = [
  { id: "tudo", nome: "Tudo" },
  { id: "conversa", nome: "Conversa" },
  { id: "ferramentas", nome: "Ferramentas" },
];

const PASSA: Record<Filtro, TipoMensagem[]> = {
  tudo: ["usuario", "resposta", "ferramenta", "aviso"],
  conversa: ["usuario", "resposta"],
  ferramentas: ["ferramenta"],
};

interface Props {
  mensagens: Mensagem[];
  aoEnviar: (texto: string) => Promise<void>;
  podeEnviar: boolean;
}

export function filtrarMensagens(mensagens: Mensagem[], filtro: Filtro, busca: string): Mensagem[] {
  const termo = busca.trim().toLowerCase();
  return mensagens.filter(
    (m) =>
      PASSA[filtro].includes(m.tipo) &&
      (!termo || m.texto.toLowerCase().includes(termo) || (m.ferramenta ?? "").toLowerCase().includes(termo)),
  );
}

export function Conversa({ mensagens, aoEnviar, podeEnviar }: Props) {
  const [filtro, setFiltro] = useState<Filtro>("tudo");
  const [busca, setBusca] = useState("");
  const [texto, setTexto] = useState("");
  const [erro, setErro] = useState("");
  const lista = useRef<HTMLOListElement>(null);
  const visiveis = useMemo(() => filtrarMensagens(mensagens, filtro, busca), [mensagens, filtro, busca]);

  useEffect(() => {
    const el = lista.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [visiveis.length]);

  async function enviar(e: FormEvent) {
    e.preventDefault();
    const limpo = texto.trim();
    if (!limpo) return;
    setErro("");
    try {
      await aoEnviar(limpo);
      setTexto("");
    } catch {
      setErro("Não consegui falar com o Jarvis.");
    }
  }

  return (
    <section className="cartao conversa" aria-labelledby="titulo-conversa">
      <div className="cartao__topo">
        <h2 id="titulo-conversa">Conversa</h2>
        <div className="chips" role="group" aria-label="Filtrar mensagens">
          {FILTROS.map((f) => (
            <button
              key={f.id}
              type="button"
              className={`chip${filtro === f.id ? " chip--ativo" : ""}`}
              aria-pressed={filtro === f.id}
              onClick={() => setFiltro(f.id)}
            >
              {f.nome}
            </button>
          ))}
        </div>
      </div>
      <input
        className="busca"
        type="search"
        value={busca}
        onChange={(e) => setBusca(e.target.value)}
        placeholder="Buscar na conversa…"
        aria-label="Buscar na conversa"
      />
      <ol className="mensagens" ref={lista} aria-live="polite">
        {visiveis.length === 0 && <li className="vazio">{mensagens.length ? "Nada encontrado." : "Aguardando o primeiro pedido…"}</li>}
        {visiveis.map((m) => (
          <li key={m.id} className={`mensagem mensagem--${m.tipo}`}>
            <span className="mensagem__hora">{m.hora.slice(0, 5)}</span>
            {m.tipo === "ferramenta" ? (
              <p>
                <code>{m.ferramenta}</code> {m.texto}
              </p>
            ) : (
              <p>{m.texto}</p>
            )}
          </li>
        ))}
      </ol>
      <form className="campo" onSubmit={enviar}>
        <input
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          placeholder={podeEnviar ? "Digite um comando para o Jarvis…" : "Jarvis desconectado"}
          aria-label="Comando para o Jarvis"
          disabled={!podeEnviar}
          maxLength={500}
        />
        <button type="submit" className="botao" disabled={!podeEnviar || !texto.trim()}>
          Enviar
        </button>
      </form>
      {erro && <p className="erro" role="alert">{erro}</p>}
    </section>
  );
}
