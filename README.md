# Diagnóstico comercial: o que mexer primeiro e quanto vale

> Case de processo seletivo, refeito para portfólio. A Sales é uma empresa fictícia. A base, os valores e os materiais originais não estão aqui, porque pertencem à empresa que aplicou o desafio. **Todos os números deste repositório são fictícios, gerados por código.** Código escrito com apoio de IA a partir das regras e do método que aplico.

## A decisão em um minuto

A Sales vende serviços de marketing e tem seis meses de vendas e reuniões registradas. Os sócios perguntam por onde começar.

**Recomendação: antes de comprar mais tráfego, registrar por que a venda se perde.**

- Cada ponto a mais de conversão vale cerca de **R$ 73 mil** em seis meses, e ninguém sabe o que faria a conversão subir. Descobrir isso custa um campo obrigatório, não verba.
- **354 reuniões** aconteceram e não viraram venda. Nenhuma tem o motivo anotado.
- Enquanto o registro começa, dá para agir na **carteira**: R$ 45 mil estimados, sem gastar com mídia.

![Quanto vale cada alavanca](imagens/alavancas.svg)

**Como ler:** as barras cinza usam a mesma régua, fechar um terço da distância até um nível que a empresa já atingiu. A azul mostra quanto vale um ponto e serve de referência, não de disputa. Fechando 45% da distância em vez de um terço, o tráfego empataria com um ponto de conversão. A recomendação não depende dessa comparação: ela se apoia no custo baixo do registro e na falta de resposta para 354 reuniões.

| Quando | O que fazer | Como saber se funcionou |
|---|---|---|
| Semanas 1 e 2 | Resultado e motivo obrigatórios ao fim de cada reunião | 90% das reuniões com motivo registrado |
| Semanas 2 a 6 | Oferecer o premium às contas da carteira que ainda não têm | Premium em 25% das vendas da carteira (hoje, 19%) |
| Semana 6 | Ler os motivos e escolher uma causa para atacar | Conversão do mês contra o ponto de partida, 13% |
| Depois disso | Decidir sobre o tráfego, já sabendo por que a mudança de março derrubou o volume | Custo por venda, não por lead |

## Por que não começar pelo tráfego, se ele aparece na frente

O tráfego está em primeiro entre as três alavancas (R$ 54 mil contra R$ 45 mil da carteira), mas a diferença é pequena para o tamanho da base. Refiz a conta 5.000 vezes, sorteando as vendas de novo: **em 33% delas, a carteira passa à frente.**

Quando a conta não separa duas opções, decido por custo e risco. A carteira não pede verba e já conhece a empresa. O tráfego pede investimento, e ninguém sabe ainda o que causou a queda.

## Até onde dá para confiar

![Conversão por fonte](imagens/conversao.svg)

"Tráfego converte mais que outbound" seria uma leitura apressada. A diferença observada é de 0,6 ponto, e com esta quantidade de reuniões ela pode estar entre 6 pontos a menos e 7 a mais. A base não permite dizer qual converte melhor. A recuperação parece melhor, mas são 12 vendas. Vale investigar, não vale apostar a meta nela.

## Como a IA entra: ela sugere, o código confere

O vendedor escreve a anotação do jeito dele. A IA sugere o motivo da perda e copia o trecho que prova. O CRM só recebe o que o código encontra no texto.

```mermaid
flowchart LR
  A[Reunião sem venda] --> B[Anotação do vendedor]
  B --> C[IA sugere motivo e trecho]
  C --> D{O trecho existe na anotação?}
  D -- Sim --> E[(Motivo gravado no negócio)]
  D -- Não --> F[Fila de revisão]
  E --> G[Amostra semanal conferida por uma pessoa]
```

- **Não uso a "confiança" que o modelo declara.** Exijo uma prova que dá para verificar.
- **"Não sei" é resposta válida.** Sem motivo claro, vai para revisão em vez de virar "preço".
- **Conheço o furo.** No exemplo R7, o trecho existe e o motivo está errado: o cliente disse que o preço estava dentro do esperado, e a IA marcou preço. A conferência automática não pega isso. Por isso existe a amostra semanal.

O código está pronto para a ação de código personalizado do HubSpot: [`hubspot/motivo-da-perda.cjs`](hubspot/motivo-da-perda.cjs). Propriedades, workflow e critérios para ligar: [`docs/hubspot.md`](docs/hubspot.md).

## O que foi do case e o que acrescentei

| Entregue no case | Acrescentado aqui |
|---|---|
| Painel com filtros, estratégia, cadência de outbound e apresentação | Valor de cada alavanca com a mesma régua |
| Regras de cálculo e tratamento das lacunas da base | Teste de firmeza da ordem e faixa de confiança |
| [Perguntas ao sócio e ações](docs/perguntas-e-acoes.md), [cadência de outbound](docs/cadencia-outbound.md) | Leitura do motivo da perda por IA e desenho no HubSpot |

## Executar

Precisa de Node.js 20 ou mais novo. Não há dependências para instalar.

```bash
npm run diagnostico  # as análises e a priorização, no terminal
npm run avaliar-ia   # o que a conferência grava, barra e deixa passar
npm run graficos     # grava os SVG em imagens/
npm test             # 14 testes, sem acesso à internet
```

| Onde | O que tem |
|---|---|
| [`src/decisao.js`](src/decisao.js) | Alavancas, valor do ponto de conversão, faixa de 95% e sorteios |
| [`src/diagnostico.js`](src/diagnostico.js) | Funil, participação, ticket médio e lacunas |
| [`hubspot/`](hubspot/motivo-da-perda.cjs) | Ação de workflow, com tratamento de erro |
| [`docs/metodo.md`](docs/metodo.md) | Regras de cálculo e premissas |

## Limites

- As alavancas supõem fechar um terço da distância até uma referência da própria empresa. É uma régua para comparar, não uma previsão.
- O valor do ponto supõe que as vendas a mais teriam o mesmo ticket médio das atuais.
- As estimativas são de receita. A base não tem margem nem custo de mídia.
- Um ponto de conversão mostra quanto vale descobrir a causa. Não garante que o ponto virá.
- As respostas da IA no exemplo são simuladas, para testar a conferência. Não medem o acerto de nenhum modelo, e a ação ainda não rodou em um portal real.
