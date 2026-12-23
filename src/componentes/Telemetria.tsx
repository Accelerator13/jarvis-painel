import type { Ponto } from "../estado/painel";
import { useIdioma } from "../i18n";
import type { Telemetria as Dados } from "../tipos";
import { Anel } from "./Anel";
import { Sparkline } from "./Sparkline";

interface Props {
  telemetria: Dados | null;
  historico: Ponto[];
}

export function Telemetria({ telemetria, historico }: Props) {
  const { t } = useIdioma();
  const ram = telemetria && telemetria.ram_total > 0 ? (telemetria.ram_usada / telemetria.ram_total) * 100 : null;
  const gpu = telemetria?.gpu ?? null;
  return (
    <section className="cartao" aria-labelledby="titulo-telemetria">
      <h2 id="titulo-telemetria">{t("sistemas")}</h2>
      <div className="aneis">
        <Anel rotulo="CPU" valor={telemetria ? telemetria.cpu : null} alerta={85} />
        <Anel
          rotulo="RAM"
          valor={ram}
          alerta={90}
          detalhe={telemetria ? `${telemetria.ram_usada.toFixed(1)} / ${telemetria.ram_total.toFixed(0)} GB` : undefined}
        />
        <Anel rotulo="GPU" valor={gpu ? gpu.uso : null} alerta={90} detalhe={gpu?.nome} />
        <Anel rotulo={t("tempGpu")} valor={gpu ? gpu.temp : null} max={100} unidade="°" alerta={80} />
      </div>
      <div className="linhas">
        <div>
          <span className="rotulo">{t("cpu2min")}</span>
          <Sparkline valores={historico.map((p) => p.cpu)} rotulo={t("cpu2min")} vazio={t("coletando")} />
        </div>
        <div>
          <span className="rotulo">{t("gpu2min")}</span>
          <Sparkline valores={historico.map((p) => p.gpu)} rotulo={t("gpu2min")} vazio={t("coletando")} />
        </div>
      </div>
    </section>
  );
}
