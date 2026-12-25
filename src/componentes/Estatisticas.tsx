import { useState } from "react";
import { formatarMinutos, resumirHistorico } from "../estado/historico";
import { ferramentasMaisUsadas } from "../estado/painel";
import { useIdioma, type Chave } from "../i18n";
import type { DiaHistorico } from "../tipos";

type Periodo = "sessao" | "7" | "30";

const PERIODOS: { id: Periodo; nome: Chave }[] = [
  { id: "sessao", nome: "sessao" },
  { id: "7", nome: "dias7" },
  { id: "30", nome: "dias30" },
];

interface Props {
  usoFerramentas: Record<string, number>;
  pedidosPorHora: number[];
  historico: DiaHistorico[];
}

function TempoPorDia({ dias, rotulo, dicas, nomes }: { dias: { foco: number; jogo: number }[]; rotulo: string; dicas: string[]; nomes: [string, string] }) {
  const maior = Math.max(1, ...dias.map((d) => d.foco + d.jogo));
  return (
    <div className="horas horas--tempo" role="img" aria-label={rotulo}>
      {dias.map((d, i) => (
        <span key={i} className="horas__pilha" title={`${dicas[i]}: ${nomes[0]} ${formatarMinutos(d.foco)} · ${nomes[1]} ${formatarMinutos(d.jogo)}`}
          style={{ height: `${Math.max(3, ((d.foco + d.jogo) / maior) * 100)}%` }}>
          <span className="horas__jogo" style={{ flexGrow: d.jogo }} />
          <span className="horas__foco" style={{ flexGrow: d.foco }} />
        </span>
      ))}
    </div>
  );
}

function Colunas({ valores, rotulo, dicas }: { valores: number[]; rotulo: string; dicas: string[] }) {
  const maior = Math.max(1, ...valores);
  return (
    <div className="horas" role="img" aria-label={rotulo}>
      {valores.map((n, i) => (
        <span key={i} className="horas__coluna" title={`${dicas[i]}: ${n}`} style={{ height: `${Math.max(4, (n / maior) * 100)}%` }} data-cheia={n > 0} />
      ))}
    </div>
  );
}

export function Estatisticas({ usoFerramentas, pedidosPorHora, historico }: Props) {
  const { t, idioma } = useIdioma();
  const [periodo, setPeriodo] = useState<Periodo>("sessao");

  const resumo =
    periodo === "sessao"
      ? {
          pedidos: pedidosPorHora.reduce((a, b) => a + b, 0),
          acoes: Object.values(usoFerramentas).reduce((a, b) => a + b, 0),
          tipos: Object.keys(usoFerramentas).length,
          ferramentas: usoFerramentas,
          porDia: [],
          porHora: pedidosPorHora,
          tempo: [],
          jogos: {},
        }
      : resumirHistorico(historico, Number(periodo));

  const top = ferramentasMaisUsadas(resumo.ferramentas);
  const maiorFerramenta = top[0]?.[1] ?? 0;
  const semHistorico = periodo !== "sessao" && historico.length === 0;
  const formatoDia = new Intl.DateTimeFormat(idioma === "en" ? "en-US" : "pt-BR", { day: "2-digit", month: "2-digit" });
  const dia = (iso: string) => formatoDia.format(new Date(`${iso}T12:00:00`));

  return (
    <section className="cartao" aria-labelledby="titulo-estatisticas">
      <div className="cartao__topo">
        <h2 id="titulo-estatisticas">{t("estatisticas")}</h2>
        <div className="chips" role="group" aria-label={t("periodo")}>
          {PERIODOS.map((p) => (
            <button key={p.id} type="button" className={`chip${periodo === p.id ? " chip--ativo" : ""}`} aria-pressed={periodo === p.id} onClick={() => setPeriodo(p.id)}>
              {t(p.nome)}
            </button>
          ))}
        </div>
      </div>

      {semHistorico ? (
        <p className="vazio">{t("semHistorico")}</p>
      ) : (
        <>
          <dl className="numeros">
            <div>
              <dt>{t("pedidos")}</dt>
              <dd>{resumo.pedidos}</dd>
            </div>
            <div>
              <dt>{t("acoes")}</dt>
              <dd>{resumo.acoes}</dd>
            </div>
            <div>
              <dt>{t("tipos")}</dt>
              <dd>{resumo.tipos}</dd>
            </div>
          </dl>

          <h3>{t("maisUsadas")}</h3>
          {top.length === 0 ? (
            <p className="vazio">{t("nenhumaAcao")}</p>
          ) : (
            <ul className="barras">
              {top.map(([nome, vezes]) => (
                <li key={nome}>
                  <span className="barras__nome">{nome.replace(/_/g, " ")}</span>
                  <span className="barras__trilho">
                    <span className="barras__valor" style={{ width: `${(vezes / maiorFerramenta) * 100}%` }} />
                  </span>
                  <span className="barras__num">{vezes}</span>
                </li>
              ))}
            </ul>
          )}

          {periodo !== "sessao" && (
            <>
              <h3>{t("porDia")}</h3>
              <Colunas valores={resumo.porDia.map((d) => d.pedidos)} rotulo={`${t("porDia")}: ${resumo.pedidos}`} dicas={resumo.porDia.map((d) => dia(d.dia))} />
              {resumo.porDia.length > 0 && (
                <div className="horas__eixo" aria-hidden="true">
                  <span>{dia(resumo.porDia[0].dia)}</span>
                  <span>{dia(resumo.porDia[resumo.porDia.length - 1].dia)}</span>
                </div>
              )}
            </>
          )}

          {periodo !== "sessao" && resumo.tempo.some((d) => d.foco + d.jogo > 0) && (() => {
            const foco = resumo.tempo.reduce((a, d) => a + d.foco, 0);
            const jogo = resumo.tempo.reduce((a, d) => a + d.jogo, 0);
            const [maisJogado] = Object.entries(resumo.jogos).sort((a, b) => b[1] - a[1]);
            return (
              <>
                <h3>{t("tempoPorDia")}</h3>
                <p className="legenda">
                  <span><i className="legenda__cor legenda__cor--foco" aria-hidden="true" />{t("foco")} {formatarMinutos(foco)}</span>
                  <span><i className="legenda__cor legenda__cor--jogo" aria-hidden="true" />{t("jogo")} {formatarMinutos(jogo)}</span>
                  {maisJogado && <span>{t("maisJogado")}: {maisJogado[0]}</span>}
                </p>
                <TempoPorDia dias={resumo.tempo} nomes={[t("foco"), t("jogo")]} dicas={resumo.tempo.map((d) => dia(d.dia))}
                  rotulo={`${t("tempoPorDia")}: ${t("foco")} ${formatarMinutos(foco)}, ${t("jogo")} ${formatarMinutos(jogo)}`} />
              </>
            );
          })()}

          <h3>{t("porHora")}</h3>
          <Colunas valores={resumo.porHora} rotulo={`${t("porHora")}: ${resumo.pedidos}`} dicas={resumo.porHora.map((_, h) => `${h}h`)} />
          <div className="horas__eixo" aria-hidden="true">
            <span>0h</span>
            <span>6h</span>
            <span>12h</span>
            <span>18h</span>
            <span>23h</span>
          </div>
        </>
      )}
    </section>
  );
}
