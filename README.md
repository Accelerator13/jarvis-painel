# Painel do J.A.R.V.I.S.

Painel web em **React + TypeScript** para o [J.A.R.V.I.S.](https://github.com/Accelerator13/jarvis), o meu assistente de voz para Windows. Mostra em tempo real o que o Jarvis está fazendo: telemetria do PC, timers, a conversa com as ferramentas que ele usou e estatísticas da sessão.

**[Ver a demonstração](https://accelerator13.github.io/jarvis-painel/)** (dados simulados, roda direto no navegador) · **[English demo](https://accelerator13.github.io/jarvis-painel/?lang=en)**

![Painel do Jarvis](docs/painel.png)

<details><summary>Em inglês</summary>

![Jarvis dashboard in English](docs/painel-en.png)

</details>

## O que ele faz

- **Sistemas:** CPU, RAM, uso e temperatura da GPU em anéis animados, com gráfico dos últimos 2 minutos.
- **Timers:** contagem regressiva com anel de progresso; criar e cancelar pelo painel.
- **Conversa:** pedidos, respostas e as ferramentas que o Jarvis chamou, com filtro e busca.
- **Comandos:** digite e o Jarvis executa como se você tivesse falado.
- **Ações rápidas:** botões para "cheguei em casa", resumo do dia, diagnóstico, música, volume, os protocolos do Jarvis e "sim/não" para as confirmações.
- **Estatísticas:** da sessão, dos últimos 7 ou 30 dias (o Jarvis guarda o histórico), com ferramentas mais usadas, pedidos por dia e por hora.
- **Português e inglês:** botão PT/EN (também `?lang=en`); a demonstração conversa no idioma escolhido.

## Dois modos

| Onde abre | Modo | De onde vêm os dados |
|---|---|---|
| GitHub Pages ou qualquer site | Demonstração | Simulação em `src/fontes/demo.ts` (conversa roteirizada, telemetria aleatória, timers que funcionam) |
| `http://127.0.0.1:8765/painel/` (com o Jarvis aberto) | Ao vivo | Server-Sent Events do servidor do HUD (`/eventos`), comandos por `POST /comando`, histórico em `/historico.json` e protocolos em `/protocolos.json` |

O modo é escolhido pelo endereço; `?modo=demo` ou `?modo=aovivo` força um dos dois.

O painel ao vivo é servido pelo próprio servidor do Jarvis, então tudo fica no mesmo endereço local: sem CORS e sem abrir nada para a internet.

## Como foi feito

- **React 18 + TypeScript (strict) + Vite**, sem biblioteca de componentes nem de gráficos: os anéis, as linhas e as barras são SVG e CSS.
- **Estado num reducer puro** (`src/estado/painel.ts`): cada evento do Jarvis vira o próximo estado. Isso facilita testar sem navegador.
- **Fonte de dados como interface** (`Fonte`): a versão ao vivo (`EventSource` + `fetch`) e a demonstração seguem o mesmo contrato, e os testes usam uma fonte falsa.
- **Internacionalização sem biblioteca:** um contexto React com os textos em português e inglês, tipados (uma chave que falta não compila), e a escolha salva no navegador.
- **Histórico de demonstração determinístico:** um gerador pseudoaleatório com semente cria 30 dias de uso realistas, sempre iguais (bom para testes e capturas de tela).
- **Testes com Vitest + Testing Library:** reducer, utilitários, as duas fontes (com timers falsos e `EventSource` simulado) e a interface pelo ponto de vista do usuário.
- **CI no GitHub Actions:** checagem de tipos, testes e build a cada push; o `main` publica no GitHub Pages.
- Responsivo (de 360 px a telas largas), com foco visível, `aria-live` nas atualizações e respeito a "reduzir movimento".

## Rodar

```bash
npm install
npm run dev        # http://localhost:5173 (ao vivo se o Jarvis estiver aberto; senão use ?modo=demo)
npm test           # testes
npm run build      # gera a pasta dist/
```

## Estrutura

```
src/
  App.tsx              layout e escolha da fonte
  useJarvis.ts         hook que liga a fonte ao reducer
  tipos.ts             eventos do Jarvis e o contrato Fonte
  estado/painel.ts     reducer e estatísticas
  fontes/              aovivo.ts, demo.ts, escolher.ts
  i18n.tsx             textos em português e inglês
  useHistorico.ts      histórico de 30 dias e protocolos
  estado/historico.ts  resumo do histórico e dados da demonstração
  componentes/         Cabecalho, Telemetria, Anel, Sparkline, Timers, Conversa, Acoes, Estatisticas
tests/                 Vitest + Testing Library
```

Feito por [Alexandre Pereira](https://github.com/Accelerator13) · [Portfólio](https://portfolio-alexande051198.netlify.app)
