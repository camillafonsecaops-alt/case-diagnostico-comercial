# Desenho no HubSpot

Proposta de implantação. Ainda não rodou em portal.

## Propriedades

| Objeto | Propriedade | Tipo | Quem preenche |
|---|---|---|---|
| Reunião | `hs_meeting_outcome` (nativa) | Lista | Vendedor, ao fim da reunião |
| Negócio | `anotacoes_reuniao` | Texto de várias linhas | Vendedor |
| Negócio | `motivo_perda_sugerido` | Lista com os seis motivos | Workflow |
| Negócio | `motivo_perda_trecho` | Texto | Workflow |
| Negócio | `motivo_perda_situacao` | Lista: gravar, revisar, conferido | Workflow e revisor |

A sugestão fica separada do motivo oficial. Assim dá para medir quantas vezes a pessoa corrige a IA.

## Workflow de negócio

1. **Entrada:** negócio foi para a etapa de perda e `anotacoes_reuniao` está preenchida.
2. **Código personalizado:** `motivo-da-perda.cjs`, com `anotacoes_reuniao` como propriedade de entrada.
3. **Desvio por `destino`:** "gravar" preenche o motivo sugerido e o trecho. "revisar" cria tarefa para o dono do negócio.
4. **Sem anotação:** outro desvio cria a tarefa de preencher, com prazo de um dia útil.

## Por que nativo onde dá e código só em um ponto

| Parte | Escolha | Motivo |
|---|---|---|
| Obrigar motivo na perda | Regra de etapa do pipeline | Já existe, qualquer admin mantém |
| Tarefas, prazos e desvios | Workflow | Já existe |
| Ler texto livre e conferir a prova | Código personalizado | Precisa chamar o modelo e verificar a resposta |
| n8n ou similar | Fora por enquanto | Só vale quando entrar gravação ou outro sistema |

## Tratamento de erro

| Situação | O que acontece |
|---|---|
| Limite de requisições ou queda do provedor (429, 5xx) | O erro volta para o workflow tentar de novo |
| Chave inválida ou outro erro definitivo | Vai para revisão, sem ficar repetindo |
| Demora | A chamada é cortada em 12 segundos e vai para revisão |
| Anotação com instrução escondida | Tratada como dado. Mesmo que o modelo obedeça, só passa motivo da lista com trecho existente |

## Critérios para ligar

1. Uma pessoa classifica 100 reuniões antigas, sem ver a resposta da IA.
2. A IA lê as mesmas 100. Mede-se quanto foi gravado sozinho e quanto disso estava certo.
3. Liga se pelo menos 90% do que foi gravado estiver certo. Abaixo disso, tudo passa por revisão.
4. Depois de ligar, 20 casos por semana são conferidos. Se cair de 90%, volta para revisão.

Os números 100, 90% e 20 são ponto de partida, a combinar com a liderança.

## Dados pessoais

A anotação pode citar nomes. Antes de ligar: conferir o contrato com o provedor de IA, enviar só a anotação, sem contato nem empresa, e orientar o time a não registrar dado sensível.

## Referências

- [Ações de código personalizado em workflows](https://developers.hubspot.com/docs/api-reference/latest/automation/workflow-actions/custom-code-actions)
- [API de reuniões](https://developers.hubspot.com/docs/api-reference/latest/crm/activities/meetings/guide)
