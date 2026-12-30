# Diagnóstico comercial: do funil às ações

> Case de processo seletivo, refeito para portfólio. A Sales é uma empresa fictícia. A base, os valores e os materiais originais não estão aqui, porque pertencem à empresa que aplicou o desafio. **Todos os números deste repositório são fictícios, gerados por código.** Código de demonstração escrito com apoio de IA a partir das regras e do método que aplico.

## Problema

A Sales, uma agência de marketing digital, organizou o processo comercial e tem seis meses de vendas e reuniões registradas. Os sócios querem saber três coisas: quem compra, o que trava e por onde começar.

## O que foi entregue no case

| Entrega | Conteúdo |
|---|---|
| Painel em planilha | 12 gráficos com quatro filtros: estratégia, segmento, pré-vendedor e canal |
| Estratégia | Cinco perguntas ao sócio, resposta simulada e a ação que nasce de cada uma |
| Outbound | Cadência de seis contatos em dez dias úteis, com mensagens e caminho por resposta |
| Apresentação | Seis páginas, do contexto à decisão |

Este repositório traz o método, as regras de cálculo testadas e os roteiros.

## Como a análise conta a história

```mermaid
flowchart LR
  A[Quem compra] --> B[De onde vem a venda]
  B --> C[Onde dá para vender mais]
  C --> D[Quem vende]
  D --> E[O que trava]
  E --> F{A base explica o motivo?}
  F -- Sim --> G[Ação]
  F -- Não --> H[Pergunta ao sócio] --> G
```

![Quem compra](imagens/quem-compra.svg)

![O que trava](imagens/o-que-trava.svg)

![Conversão por fonte](imagens/conversao.svg)

## Decisões de desenho

- **Lacuna vira pergunta, não conclusão.** A base mostra que a reunião não virou venda, mas não diz por quê. Inventar o motivo levaria à ação errada.
- **Falta e conversão são contas separadas.** Falta se mede sobre reuniões agendadas. Conversão, sobre realizadas. Misturar as duas esconde onde está o problema.
- **Percentual sempre com o número ao lado.** 25% de 48 reuniões pede uma leitura diferente de 11% de 210.
- **Mês parcial fica fora da comparação.** Incluir um mês incompleto exageraria a queda.
- **Termo sem definição não vira categoria.** "Recuperação" pode ser ex-cliente ou negociação que parou. Sem definição, não entra como cliente novo.
- **Cor tem função.** Azul para resultado, vermelho para atenção e cinza para comparação.

## Estrutura

| Pasta | O que tem |
|---|---|
| [`src/diagnostico.js`](src/diagnostico.js) | Regras de cálculo, em funções puras |
| [`src/gerar-dados.js`](src/gerar-dados.js) | Gerador da base fictícia, com semente fixa |
| [`src/graficos.js`](src/graficos.js) | Gráficos em SVG, sem dependências |
| [`testes/`](testes/diagnostico.test.js) | Testes das regras e da consistência da base |
| [`docs/metodo.md`](docs/metodo.md) | Passo a passo e regras de cálculo |
| [`docs/perguntas-e-acoes.md`](docs/perguntas-e-acoes.md) | Perguntas ao sócio e ações |
| [`docs/cadencia-outbound.md`](docs/cadencia-outbound.md) | Cadência, mensagens e respostas |

## Executar

Precisa de Node.js 20 ou mais novo. Não há dependências para instalar.

```bash
npm run dados        # gera a base fictícia
npm run diagnostico  # mostra as análises no terminal
npm run graficos     # grava os SVG em imagens/
npm test             # roda os testes
```

## Como levar para a operação

1. Combinar com o time um campo obrigatório de resultado e outro de motivo ao fim de cada reunião.
2. Ler vendas e reuniões direto do sistema usado pela empresa, em vez de planilha manual.
3. Rodar o diagnóstico todo mês e comparar com o ponto de partida.
4. Medir o que mudou para o cliente depois da compra, para gerar cases e corrigir a oferta.

## Limites

- A análise mostra onde a venda para, não a causa.
- Diferença entre vendedores pode vir da carteira que cada um recebe, não só da habilidade.
- Com poucas vendas por grupo, o percentual oscila muito. Serve para priorizar a conversa, não para dar veredito.
- As respostas do sócio e as metas são hipóteses a validar.
