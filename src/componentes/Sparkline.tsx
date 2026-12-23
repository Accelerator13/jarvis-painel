interface Props {
  vazio?: string;
  valores: (number | null)[];
  max?: number;
  rotulo: string;
}

/** Linha do tempo simples em SVG (sem biblioteca de gráficos). */
export function Sparkline({ valores, max = 100, rotulo, vazio = "Coletando dados…" }: Props) {
  const largura = 240;
  const altura = 48;
  const validos = valores.map((v, i) => [i, v] as const).filter((p): p is readonly [number, number] => p[1] !== null);
  if (validos.length < 2) {
    return <div className="sparkline sparkline--vazia">{vazio}</div>;
  }
  const passo = largura / Math.max(1, valores.length - 1);
  const pontos = validos
    .map(([i, v]) => `${(i * passo).toFixed(1)},${(altura - (Math.min(v, max) / max) * altura).toFixed(1)}`)
    .join(" ");
  return (
    <svg className="sparkline" viewBox={`0 0 ${largura} ${altura}`} preserveAspectRatio="none" role="img" aria-label={rotulo}>
      <polyline points={pontos} />
    </svg>
  );
}
