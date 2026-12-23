/** 754 -> "12:34"; 3725 -> "1:02:05". */
export function formatarDuracao(segundos: number): string {
  const total = Math.max(0, Math.ceil(segundos));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const dois = (n: number) => String(n).padStart(2, "0");
  return h > 0 ? `${h}:${dois(m)}:${dois(s)}` : `${dois(m)}:${dois(s)}`;
}

/** Quanto falta (segundos) e que fração do timer já passou (0 a 1). */
export function progressoDoTimer(fim: number, total: number, agoraMs: number): { falta: number; fracao: number } {
  const falta = Math.max(0, fim - agoraMs / 1000);
  const fracao = total > 0 ? Math.min(1, Math.max(0, 1 - falta / total)) : 1;
  return { falta, fracao };
}

/** "timer de 10 minutos para o macarrão": o mesmo que o Jarvis entende por voz. */
export function comandoDeTimer(minutos: number, nome: string): string {
  const qtd = Math.max(1, Math.round(minutos));
  const unidade = qtd === 1 ? "minuto" : "minutos";
  const para = nome.trim() ? ` para ${nome.trim()}` : "";
  return `timer de ${qtd} ${unidade}${para}`;
}
