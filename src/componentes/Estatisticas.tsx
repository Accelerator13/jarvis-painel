import { ferramentasMaisUsadas } from "../estado/painel";

interface Props {
  usoFerramentas: Record<string, number>;
  pedidosPorHora: number[];
}

export function Estatisticas({ usoFerramentas, pedidosPorHora }: Props) {
  const top = ferramentasMaisUsadas(usoFerramentas);
  const maiorFerramenta = top[0]?.[1] ?? 0;
  const totalPedidos = pedidosPorHora.reduce((a, b) => a + b, 0);
  const totalFerramentas = Object.values(usoFerramentas).reduce((a, b) => a + b, 0);
  const maiorHora = Math.max(1, ...pedidosPorHora);

  return (
    <section className="cartao" aria-labelledby="titulo-estatisticas">
      <h2 id="titulo-estatisticas">Nesta sessão</h2>
      <dl className="numeros">
        <div>
          <dt>Pedidos</dt>
          <dd>{totalPedidos}</dd>
        </div>
        <div>
          <dt>Ações</dt>
          <dd>{totalFerramentas}</dd>
        </div>
        <div>
          <dt>Tipos</dt>
          <dd>{Object.keys(usoFerramentas).length}</dd>
        </div>
      </dl>

      <h3>Ferramentas mais usadas</h3>
      {top.length === 0 ? (
        <p className="vazio">Nenhuma ação ainda.</p>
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

      <h3>Pedidos por hora</h3>
      <div className="horas" role="img" aria-label={`Pedidos por hora do dia, total ${totalPedidos}`}>
        {pedidosPorHora.map((n, h) => (
          <span key={h} className="horas__coluna" title={`${h}h: ${n}`} style={{ height: `${Math.max(4, (n / maiorHora) * 100)}%` }} data-cheia={n > 0} />
        ))}
      </div>
      <div className="horas__eixo" aria-hidden="true">
        <span>0h</span>
        <span>6h</span>
        <span>12h</span>
        <span>18h</span>
        <span>23h</span>
      </div>
    </section>
  );
}
