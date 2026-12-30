# Método

## 1. Conferir antes de analisar

- Reuniões agendadas = realizadas + faltas + sem registro, em cada fonte e mês.
- A soma das vendas por qualquer campo bate com o total.
- Campo vazio aparece como "Sem registro", nunca é descartado.
- Nomes parecidos de pessoas são sinalizados, não unidos por conta própria.

## 2. Calcular com regras explícitas

| Indicador | Conta | Cuidado |
|---|---|---|
| Ticket médio | Receita ÷ vendas | Média simples, sempre com o número de vendas ao lado |
| Conversão | Vendas ÷ reuniões realizadas | Só para fontes com reunião registrada |
| Faltas | Faltas ÷ reuniões agendadas | Não usar realizadas como base |
| Participação | Receita do grupo ÷ receita total | Arredondamento comum: sobe a partir de 0,5 |
| Antes e depois | Média mensal de cada período | Mês parcial fica fora |

## 3. Separar fato, leitura e pergunta

| Tipo | Exemplo |
|---|---|
| Fato | "354 reuniões realizadas não viraram venda" |
| Leitura | "O fim da reunião não tem um padrão de registro" |
| Pergunta | "O que costuma pesar quando o cliente não fecha?" |

O número do exemplo vem da base fictícia deste repositório.

## 4. Transformar em ação

Cada ação nasce de uma pergunta e tem um ponto de partida para medir. Se a resposta do sócio mudar, a ação muda junto.

## 5. Dar valor às opções

Todas as alavancas usam a mesma régua: fechar um terço da distância até um nível que a própria empresa já atingiu.

| Alavanca | Referência | Conta |
|---|---|---|
| Volume do tráfego | Média mensal de janeiro e fevereiro | Reuniões recuperadas × comparecimento × receita por reunião realizada |
| Premium para a carteira | Participação média do premium na empresa | Vendas da carteira que passariam a premium × diferença de ticket médio |
| Reduzir faltas do tráfego | Taxa de falta do outbound | Reuniões salvas × receita por reunião realizada |

O ponto de conversão fica fora dessa régua de propósito. Não há referência interna justa: recuperação fala com quem já conhece a empresa, outbound fala com quem nunca ouviu falar. Por isso ele aparece como valor de um ponto, não como meta.

## 6. Testar se a ordem se sustenta

- **Sorteios:** as vendas são sorteadas de novo, com repetição, 5.000 vezes. Se a primeira colocada muda com frequência, a ordem não é firme e a decisão usa outro critério. As reuniões ficam fixas, então a incerteza real é maior que a mostrada.
- **Faixa de 95% (Wilson):** mostra onde o percentual real pode estar. Duas faixas muito sobrepostas não sustentam um ranking.

## 7. Apresentar

- Um título que diz a conclusão, não o assunto.
- Rótulo de dados em toda barra, legenda de cor e ordem da maior para a menor.
- Um gráfico só entra se levar a uma decisão.
