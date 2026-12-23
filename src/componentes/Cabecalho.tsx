import type { Conexao } from "../tipos";

const TEXTO_CONEXAO: Record<Conexao, string> = {
  conectando: "Conectando…",
  online: "Ao vivo",
  offline: "Desconectado",
  demo: "Demonstração",
};

interface Props {
  conexao: Conexao;
  estado: string;
  textoEstado: string;
}

export function Cabecalho({ conexao, estado, textoEstado }: Props) {
  return (
    <header className="cabecalho">
      <div className="marca">
        <span className="marca__reator" data-estado={estado} aria-hidden="true" />
        <div>
          <h1>J.A.R.V.I.S.</h1>
          <p>Painel de controle</p>
        </div>
      </div>
      <div className="cabecalho__status">
        <span className={`pilula pilula--${conexao}`}>{TEXTO_CONEXAO[conexao]}</span>
        <span className="estado" aria-live="polite">
          {textoEstado}
        </span>
      </div>
    </header>
  );
}
