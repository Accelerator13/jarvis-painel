import type { DiaHistorico } from "../tipos";

export interface Resumo {
  pedidos: number;
  acoes: number;
  tipos: number;
  ferramentas: Record<string, number>;
  porDia: { dia: string; pedidos: number }[];
  porHora: number[];
}

/** Junta os últimos N dias do histórico em totais, ferramentas e pedidos por dia e por hora. */
export function resumirHistorico(dias: DiaHistorico[], n: number): Resumo {
  const ultimos = dias.slice(-n);
  const ferramentas: Record<string, number> = {};
  const porHora = Array<number>(24).fill(0);
  let pedidos = 0;
  for (const d of ultimos) {
    pedidos += d.pedidos;
    for (const [nome, vezes] of Object.entries(d.ferramentas ?? {})) ferramentas[nome] = (ferramentas[nome] ?? 0) + vezes;
    for (const [hora, vezes] of Object.entries(d.horas ?? {})) {
      const h = Number.parseInt(hora, 10);
      if (h >= 0 && h < 24) porHora[h] += vezes;
    }
  }
  const acoes = Object.values(ferramentas).reduce((a, b) => a + b, 0);
  return {
    pedidos,
    acoes,
    tipos: Object.keys(ferramentas).length,
    ferramentas,
    porDia: ultimos.map((d) => ({ dia: d.dia, pedidos: d.pedidos })),
    porHora,
  };
}

/** Gerador pseudoaleatório com semente (mulberry32): a demonstração mostra sempre o mesmo histórico. */
export function aleatorioComSemente(semente: number): () => number {
  let a = semente >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const FERRAMENTAS_DEMO = ["clima", "tocar_musica", "abrir_programa", "criar_timer", "data_e_hora", "criar_lembrete", "diagnostico", "resumo_do_dia"];

/** 30 dias de uso inventado, com mais pedidos à noite e nos fins de semana. */
export function historicoDeDemonstracao(hoje: Date, dias = 30): DiaHistorico[] {
  const sorte = aleatorioComSemente(1313);
  const saida: DiaHistorico[] = [];
  for (let i = dias - 1; i >= 0; i--) {
    const data = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() - i);
    const fimDeSemana = data.getDay() === 0 || data.getDay() === 6;
    const pedidos = Math.round((fimDeSemana ? 22 : 12) + sorte() * 14);
    const horas: Record<string, number> = {};
    const ferramentas: Record<string, number> = {};
    for (let p = 0; p < pedidos; p++) {
      const hora = sorte() < 0.65 ? 18 + Math.floor(sorte() * 6) : 8 + Math.floor(sorte() * 10);
      horas[String(hora).padStart(2, "0")] = (horas[String(hora).padStart(2, "0")] ?? 0) + 1;
      if (sorte() < 0.8) {
        // nem todo pedido usa ferramenta (conversa, perguntas gerais)
        const nome = FERRAMENTAS_DEMO[Math.floor(Math.pow(sorte(), 1.6) * FERRAMENTAS_DEMO.length)];
        ferramentas[nome] = (ferramentas[nome] ?? 0) + 1;
      }
    }
    const y = data.getFullYear();
    const m = String(data.getMonth() + 1).padStart(2, "0");
    const d = String(data.getDate()).padStart(2, "0");
    saida.push({ dia: `${y}-${m}-${d}`, pedidos, foco: Math.round(sorte() * 50), ferramentas, horas });
  }
  return saida;
}
