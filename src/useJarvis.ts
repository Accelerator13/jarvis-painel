import { useCallback, useEffect, useReducer, useRef } from "react";
import { estadoInicial, reduzir } from "./estado/painel";
import type { Fonte } from "./tipos";

/** Liga o painel a uma fonte de eventos (Jarvis ao vivo ou demonstração). */
export function useJarvis(fonte: Fonte) {
  const [estado, despachar] = useReducer(reduzir, estadoInicial);
  const fonteRef = useRef(fonte);
  fonteRef.current = fonte;

  useEffect(() => {
    despachar({ tipo: "limpar" });
    fonte.iniciar(
      (evento) => despachar({ tipo: "evento", evento }),
      (conexao) => despachar({ tipo: "conexao", conexao }),
    );
    return () => fonte.parar();
  }, [fonte]);

  const enviar = useCallback((texto: string) => fonteRef.current.enviar(texto), []);

  return { estado, enviar };
}
