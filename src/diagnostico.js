// Regras do diagnóstico. Funções puras: recebem registros, devolvem números.

const soma = (lista, campo) => lista.reduce((t, x) => t + Number(x[campo]), 0);

/** Arredondamento comum: sobe a partir de 0,5. Divisão por zero devolve null, não zero. */
export const percentual = (parte, total) => (total ? Math.round((parte / total) * 100) : null);
export const media = (lista, campo) => (lista.length ? Math.round(soma(lista, campo) / lista.length) : null);

/** Vendas, receita, participação e ticket médio por um campo, da maior receita para a menor. */
export function porCampo(vendas, campo) {
  const total = soma(vendas, 'valor');
  const grupos = Map.groupBy ? Map.groupBy(vendas, (v) => v[campo] || 'Sem registro')
    : vendas.reduce((m, v) => { const k = v[campo] || 'Sem registro'; m.set(k, [...(m.get(k) ?? []), v]); return m; }, new Map());
  return [...grupos].map(([nome, itens]) => ({
    nome,
    vendas: itens.length,
    receita: soma(itens, 'valor'),
    participacao: percentual(soma(itens, 'valor'), total),
    ticket: media(itens, 'valor'),
  })).sort((a, b) => b.receita - a.receita);
}

/** Funil por fonte. A conversão usa reuniões realizadas; a falta usa reuniões agendadas. */
export function funilPorFonte(vendas, reunioes) {
  return [...new Set(reunioes.map((r) => r.fonte))].map((fonte) => {
    const linhas = reunioes.filter((r) => r.fonte === fonte);
    const [agendadas, realizadas, faltas, semRegistro] = ['agendadas', 'realizadas', 'faltas', 'sem_registro'].map((c) => soma(linhas, c));
    const vendidas = vendas.filter((v) => v.fonte === fonte).length;
    return {
      fonte, agendadas, realizadas, faltas, semRegistro, vendas: vendidas,
      semVenda: realizadas - vendidas,
      conversao: percentual(vendidas, realizadas),
      taxaFalta: percentual(faltas, agendadas),
    };
  }).sort((a, b) => b.conversao - a.conversao);
}

/** Quanto pesam as vendas que incluem o produto premium e onde ele menos aparece. */
export function pesoPremium(vendas) {
  const com = vendas.filter((v) => v.premium === 'sim');
  const porFonte = [...new Set(vendas.map((v) => v.fonte))].map((fonte) => {
    const itens = vendas.filter((v) => v.fonte === fonte);
    const premium = itens.filter((v) => v.premium === 'sim').length;
    return { fonte, premium, vendas: itens.length, participacao: percentual(premium, itens.length) };
  }).sort((a, b) => b.participacao - a.participacao);
  return { nasVendas: percentual(com.length, vendas.length), naReceita: percentual(soma(com, 'valor'), soma(vendas, 'valor')), porFonte };
}

/** Participação dos N maiores vendedores na receita. */
export function concentracao(vendas, n = 3) {
  const ranking = porCampo(vendas, 'vendedor');
  const total = soma(vendas, 'valor');
  return { nomes: ranking.slice(0, n).map((x) => x.nome), participacao: percentual(soma(ranking.slice(0, n), 'receita'), total) };
}

/** Média de reuniões agendadas por mês, antes e depois de um mês de corte. */
export function antesDepois(reunioes, fonte, corte, ignorar = []) {
  const linhas = reunioes.filter((r) => r.fonte === fonte && !ignorar.includes(r.mes));
  const i = linhas.findIndex((r) => r.mes === corte);
  if (i < 1) throw new Error(`Mês de corte inválido: ${corte}`);
  return { antes: media(linhas.slice(0, i), 'agendadas'), depois: media(linhas.slice(i), 'agendadas') };
}

/** O que a base não permite responder. Vira pergunta, não conclusão. */
export function lacunas(vendas, reunioes) {
  const funil = funilPorFonte(vendas, reunioes);
  return {
    reunioesSemVendaSemMotivo: soma(funil, 'semVenda'),
    reunioesSemRegistro: soma(funil, 'semRegistro'),
    vendasSemCanal: vendas.filter((v) => !v.canal).length,
  };
}
