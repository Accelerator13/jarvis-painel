interface Props {
  rotulo: string;
  valor: number | null;
  max?: number;
  unidade?: string;
  detalhe?: string;
  /** A partir de quanto o anel fica âmbar (atenção). */
  alerta?: number;
}

/** Medidor circular, no estilo do HUD do Jarvis. */
export function Anel({ rotulo, valor, max = 100, unidade = "%", detalhe, alerta }: Props) {
  const raio = 34;
  const volta = 2 * Math.PI * raio;
  const fracao = valor === null ? 0 : Math.min(1, Math.max(0, valor / max));
  const quente = valor !== null && alerta !== undefined && valor >= alerta;
  const texto = valor === null ? "—" : `${Math.round(valor)}${unidade}`;
  return (
    <figure className={`anel${quente ? " anel--alerta" : ""}`} aria-label={`${rotulo}: ${texto}`}>
      <svg viewBox="0 0 80 80" role="img" aria-hidden="true">
        <circle className="anel__trilho" cx="40" cy="40" r={raio} />
        <circle
          className="anel__valor"
          cx="40"
          cy="40"
          r={raio}
          strokeDasharray={volta}
          strokeDashoffset={volta * (1 - fracao)}
          transform="rotate(-90 40 40)"
        />
      </svg>
      <div className="anel__texto">
        <strong>{texto}</strong>
        <span>{rotulo}</span>
      </div>
      {detalhe && <figcaption>{detalhe}</figcaption>}
    </figure>
  );
}
