import { useEffect, useState, type FormEvent } from "react";
import { useIdioma } from "../i18n";
import type { Timer } from "../tipos";
import { comandoDeTimer, formatarDuracao, progressoDoTimer } from "../util/tempo";

interface Props {
  timers: Timer[];
  aoEnviar: (comando: string) => Promise<void>;
}

function useAgora(intervaloMs = 1000) {
  const [agora, setAgora] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setAgora(Date.now()), intervaloMs);
    return () => clearInterval(id);
  }, [intervaloMs]);
  return agora;
}

export function Timers({ timers, aoEnviar }: Props) {
  const { t } = useIdioma();
  const agora = useAgora();
  const [minutos, setMinutos] = useState("10");
  const [nome, setNome] = useState("");
  const [erro, setErro] = useState("");

  async function criar(e: FormEvent) {
    e.preventDefault();
    setErro("");
    try {
      await aoEnviar(comandoDeTimer(Number(minutos) || 1, nome));
      setNome("");
    } catch {
      setErro(t("erroJarvis"));
    }
  }

  return (
    <section className="cartao" aria-labelledby="titulo-timers">
      <div className="cartao__topo">
        <h2 id="titulo-timers">{t("timers")}</h2>
        {timers.length > 0 && (
          <button type="button" className="botao botao--fantasma" onClick={() => aoEnviar("cancela os timers")}>
            {t("cancelarTodos")}
          </button>
        )}
      </div>

      {timers.length === 0 ? (
        <p className="vazio">{t("semTimers")}</p>
      ) : (
        <ul className="timers">
          {timers.map((t) => {
            const { falta, fracao } = progressoDoTimer(t.fim, t.total, agora);
            return (
              <li key={t.id} className="timer" style={{ "--fracao": fracao } as React.CSSProperties}>
                <span className="timer__anel" aria-hidden="true" />
                <div>
                  <strong className="timer__tempo">{formatarDuracao(falta)}</strong>
                  <span className="timer__nome">{t.nome}</span>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <form className="form-timer" onSubmit={criar}>
        <label>
          <span>{t("minutos")}</span>
          <input
            type="number"
            min={1}
            max={600}
            value={minutos}
            onChange={(e) => setMinutos(e.target.value)}
            required
          />
        </label>
        <label className="form-timer__nome">
          <span>{t("paraQue")}</span>
          <input value={nome} onChange={(e) => setNome(e.target.value)} placeholder={t("paraQueExemplo")} maxLength={40} />
        </label>
        <button type="submit" className="botao">{t("criar")}</button>
      </form>
      {erro && <p className="erro" role="alert">{erro}</p>}
    </section>
  );
}
