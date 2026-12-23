import { useState } from "react";
import { useIdioma, type Chave } from "../i18n";
import type { Protocolo } from "../tipos";

/** Os comandos vão em português, do jeito que o Jarvis entende por voz. */
export const COMANDOS = {
  chegueiEmCasa: "cheguei em casa",
  resumoDoDia: "resumo do dia",
  diagnostico: "diagnóstico do sistema",
  holograma: "modo holograma",
  anterior: "música anterior",
  tocarPausar: "pausa ou continua a música",
  proxima: "próxima música",
  mudo: "silencia o som",
} as const;

export const comandoDeVolume = (nivel: number) => `coloca o volume em ${Math.round(nivel)}%`;
export const comandoDeProtocolo = (p: Protocolo) => `protocolo ${p.chave}`;

interface Props {
  protocolos: Protocolo[];
  podeEnviar: boolean;
  aoEnviar: (comando: string) => Promise<void>;
}

export function Acoes({ protocolos, podeEnviar, aoEnviar }: Props) {
  const { t } = useIdioma();
  const [volume, setVolume] = useState(50);
  const [retorno, setRetorno] = useState("");

  async function enviar(comando: string, rotulo: string) {
    try {
      await aoEnviar(comando);
      setRetorno(`${t("enviado")} ${rotulo}`);
    } catch {
      setRetorno(t("erroJarvis"));
    }
  }

  const botao = (chave: keyof typeof COMANDOS, classe = "") => (
    <button type="button" className={`botao botao--acao ${classe}`} disabled={!podeEnviar} onClick={() => enviar(COMANDOS[chave], t(chave as Chave))}>
      {t(chave as Chave)}
    </button>
  );

  return (
    <section className="cartao" aria-labelledby="titulo-acoes">
      <h2 id="titulo-acoes">{t("acoesRapidas")}</h2>
      <div className="acoes">
        {botao("chegueiEmCasa")}
        {botao("resumoDoDia")}
        {botao("diagnostico")}
        {botao("holograma")}
      </div>

      <h3>{t("musica")}</h3>
      <div className="acoes acoes--midia">
        {botao("anterior")}
        {botao("tocarPausar")}
        {botao("proxima")}
      </div>
      <div className="volume">
        <label htmlFor="volume">{t("volume")}</label>
        <input id="volume" type="range" min={0} max={100} step={5} value={volume} onChange={(e) => setVolume(Number(e.target.value))} />
        <output htmlFor="volume">{volume}%</output>
        <button type="button" className="botao botao--fantasma" disabled={!podeEnviar} onClick={() => enviar(comandoDeVolume(volume), `${t("volume")} ${volume}%`)}>
          {t("aplicar")}
        </button>
        {botao("mudo", "botao--fantasma")}
      </div>

      {protocolos.length > 0 && (
        <>
          <h3>{t("protocolos")}</h3>
          <div className="acoes">
            {protocolos.map((p) => (
              <button key={p.chave} type="button" className="botao botao--acao" disabled={!podeEnviar} onClick={() => enviar(comandoDeProtocolo(p), p.nome)}>
                {p.nome}
              </button>
            ))}
          </div>
        </>
      )}

      <h3>{t("responder")}</h3>
      <div className="acoes acoes--resposta">
        <button type="button" className="botao botao--acao" disabled={!podeEnviar} onClick={() => enviar("sim", t("sim"))}>
          {t("sim")}
        </button>
        <button type="button" className="botao botao--acao" disabled={!podeEnviar} onClick={() => enviar("não", t("nao"))}>
          {t("nao")}
        </button>
      </div>
      <p className="retorno" aria-live="polite">{retorno}</p>
    </section>
  );
}
