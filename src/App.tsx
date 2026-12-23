import { useMemo, useRef } from "react";
import { Acoes } from "./componentes/Acoes";
import { Cabecalho } from "./componentes/Cabecalho";
import { Conversa } from "./componentes/Conversa";
import { Estatisticas } from "./componentes/Estatisticas";
import { Telemetria } from "./componentes/Telemetria";
import { Timers } from "./componentes/Timers";
import { criarFonte, escolherModo } from "./fontes/escolher";
import { useIdioma } from "./i18n";
import type { Fonte } from "./tipos";
import { useHistorico } from "./useHistorico";
import { useJarvis } from "./useJarvis";

export default function App({ fonte: fonteDada }: { fonte?: Fonte }) {
  const { t, idioma } = useIdioma();
  const idiomaRef = useRef(idioma);
  idiomaRef.current = idioma;
  const fonte = useMemo(() => fonteDada ?? criarFonte(escolherModo(window.location), () => idiomaRef.current), [fonteDada]);
  const { estado, enviar } = useJarvis(fonte);
  const { dias, protocolos } = useHistorico(fonte, idioma);
  const podeEnviar = estado.conexao === "online" || estado.conexao === "demo";

  return (
    <div className="app">
      <Cabecalho conexao={estado.conexao} estado={estado.estado} textoEstado={estado.textoEstado} />
      {fonte.modo === "demo" && (
        <p className="faixa-demo">
          {t("faixaDemo")} <code>127.0.0.1:8765/painel</code>.
        </p>
      )}
      {estado.conexao === "offline" && (
        <p className="faixa-demo faixa-demo--erro" role="alert">
          {t("faixaOffline")}
        </p>
      )}
      <main className="grade">
        <div className="coluna">
          <Telemetria telemetria={estado.telemetria} historico={estado.historicoTelemetria} />
          <Timers timers={estado.timers} aoEnviar={enviar} />
        </div>
        <Conversa mensagens={estado.mensagens} aoEnviar={enviar} podeEnviar={podeEnviar} />
        <div className="coluna">
          <Acoes protocolos={protocolos} podeEnviar={podeEnviar} aoEnviar={enviar} />
          <Estatisticas usoFerramentas={estado.usoFerramentas} pedidosPorHora={estado.pedidosPorHora} historico={dias} />
        </div>
      </main>
      <footer className="rodape">
        {t("feitoPor")} <a href="https://github.com/Accelerator13">Alexandre Pereira</a> · React + TypeScript ·{" "}
        <a href="https://accelerator13.github.io/jarvis">{t("conheca")}</a>
      </footer>
    </div>
  );
}
