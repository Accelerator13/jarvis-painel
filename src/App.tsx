import { useMemo } from "react";
import { Cabecalho } from "./componentes/Cabecalho";
import { Conversa } from "./componentes/Conversa";
import { Estatisticas } from "./componentes/Estatisticas";
import { Telemetria } from "./componentes/Telemetria";
import { Timers } from "./componentes/Timers";
import { criarFonte, escolherModo } from "./fontes/escolher";
import type { Fonte } from "./tipos";
import { useJarvis } from "./useJarvis";

export default function App({ fonte: fonteDada }: { fonte?: Fonte }) {
  const fonte = useMemo(() => fonteDada ?? criarFonte(escolherModo(window.location)), [fonteDada]);
  const { estado, enviar } = useJarvis(fonte);
  const podeEnviar = estado.conexao === "online" || estado.conexao === "demo";

  return (
    <div className="app">
      <Cabecalho conexao={estado.conexao} estado={estado.estado} textoEstado={estado.textoEstado} />
      {fonte.modo === "demo" && (
        <p className="faixa-demo">
          Modo demonstração com dados simulados. Com o Jarvis aberto, este painel mostra tudo ao vivo em{" "}
          <code>127.0.0.1:8765/painel</code>.
        </p>
      )}
      {estado.conexao === "offline" && (
        <p className="faixa-demo faixa-demo--erro" role="alert">
          Sem conexão com o Jarvis. Ele está aberto? Tentando de novo…
        </p>
      )}
      <main className="grade">
        <div className="coluna">
          <Telemetria telemetria={estado.telemetria} historico={estado.historicoTelemetria} />
          <Timers timers={estado.timers} aoEnviar={enviar} />
        </div>
        <Conversa mensagens={estado.mensagens} aoEnviar={enviar} podeEnviar={podeEnviar} />
        <Estatisticas usoFerramentas={estado.usoFerramentas} pedidosPorHora={estado.pedidosPorHora} />
      </main>
      <footer className="rodape">
        Feito por <a href="https://github.com/Accelerator13">Alexandre Pereira</a> · React + TypeScript ·{" "}
        <a href="https://accelerator13.github.io/jarvis">Conheça o Jarvis</a>
      </footer>
    </div>
  );
}
