import { useIdioma, type Chave, type Idioma } from "../i18n";
import type { Conexao } from "../tipos";

interface Props {
  conexao: Conexao;
  estado: string;
  textoEstado: string;
}

const ESTADOS = ["iniciando", "dormindo", "ouvindo", "pensando", "falando"];

export function Cabecalho({ conexao, estado, textoEstado }: Props) {
  const { t, idioma, trocar } = useIdioma();
  const rotuloEstado = ESTADOS.includes(estado) ? t(`estado.${estado}` as Chave) : textoEstado;
  return (
    <header className="cabecalho">
      <div className="marca">
        <span className="marca__reator" data-estado={estado} aria-hidden="true" />
        <div>
          <h1>J.A.R.V.I.S.</h1>
          <p>{t("subtitulo")}</p>
        </div>
      </div>
      <div className="cabecalho__status">
        <span className={`pilula pilula--${conexao}`}>{t(`conexao.${conexao}` as Chave)}</span>
        <span className="estado" aria-live="polite">
          {rotuloEstado}
        </span>
        <div className="idiomas" role="group" aria-label={t("idioma")}>
          {(["pt", "en"] as Idioma[]).map((i) => (
            <button key={i} type="button" className={`chip${idioma === i ? " chip--ativo" : ""}`} aria-pressed={idioma === i} onClick={() => trocar(i)}>
              {i.toUpperCase()}
            </button>
          ))}
        </div>
      </div>
    </header>
  );
}
