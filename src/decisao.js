// Da análise à decisão: quanto vale cada alavanca e o quanto dá para confiar na ordem entre elas.
const soma = (l, f) => l.reduce((t, x) => t + f(x), 0);
const mediaDe = (l, f) => (l.length ? soma(l, f) / l.length : 0);

/** Faixa de 95% para uma proporção (Wilson). Responde: com tão poucos casos, onde o percentual real pode estar? */
export function faixa(parte, total, z = 1.96) {
  if (!total) return null;
  const p = parte / total, d = 1 + (z * z) / total;
  const centro = (p + (z * z) / (2 * total)) / d;
  const margem = (z / d) * Math.sqrt((p * (1 - p)) / total + (z * z) / (4 * total * total));
  return { de: Math.max(0, centro - margem), valor: p, ate: Math.min(1, centro + margem) };
}

/**
 * Receita estimada de cada alavanca no período, com a mesma régua para todas:
 * fechar `parcela` da distância até uma referência que a própria empresa já atingiu.
 */
export function alavancas(vendas, reunioes, { parcela = 1 / 3, corte = 'Mar', parcial = 'Jun' } = {}) {
  const valor = (v) => Number(v.valor);
  const daFonte = (f) => vendas.filter((v) => v.fonte === f);
  const total = (f, c) => soma(reunioes.filter((r) => r.fonte === f), (r) => Number(r[c]));
  const trafego = reunioes.filter((r) => r.fonte === 'Tráfego pago');
  const i = trafego.findIndex((r) => r.mes === corte);
  const agendadasMes = (l) => mediaDe(l, (r) => Number(r.agendadas));
  const quedaMes = Math.max(0, agendadasMes(trafego.slice(0, i)) - agendadasMes(trafego.slice(i).filter((r) => r.mes !== parcial)));

  const pago = daFonte('Tráfego pago');
  const receitaPorReuniao = soma(pago, valor) / total('Tráfego pago', 'realizadas');
  const comparecimento = total('Tráfego pago', 'realizadas') / total('Tráfego pago', 'agendadas');
  const falta = (f) => total(f, 'faltas') / total(f, 'agendadas');

  const premium = vendas.filter((v) => v.premium === 'sim');
  const diferenca = mediaDe(premium, valor) - mediaDe(vendas.filter((v) => v.premium !== 'sim'), valor);
  const carteira = daFonte('Carteira');
  const parcelaPremium = (l) => (l.length ? l.filter((v) => v.premium === 'sim').length / l.length : 0);

  return [
    { nome: 'Volume do tráfego', receita: quedaMes * trafego.length * parcela * comparecimento * receitaPorReuniao },
    { nome: 'Premium para a carteira', receita: Math.max(0, parcelaPremium(vendas) - parcelaPremium(carteira)) * carteira.length * parcela * diferenca },
    { nome: 'Reduzir faltas do tráfego', receita: Math.max(0, falta('Tráfego pago') - falta('Outbound')) * total('Tráfego pago', 'agendadas') * parcela * receitaPorReuniao },
  ].sort((a, b) => b.receita - a.receita);
}

/** Quanto vale cada ponto percentual de conversão, só nas fontes que passam por reunião. */
export function valorDoPonto(vendas, reunioes) {
  const fontes = new Set(reunioes.map((r) => r.fonte));
  const comReuniao = vendas.filter((v) => fontes.has(v.fonte));
  return 0.01 * soma(reunioes, (r) => Number(r.realizadas)) * mediaDe(comReuniao, (v) => Number(v.valor));
}

/** Refaz a conta sorteando as vendas de novo, com repetição, e mede quantas vezes cada alavanca fica em primeiro. */
export function firmezaDaOrdem(vendas, reunioes, { rodadas = 5000, semente = 7 } = {}) {
  let s = semente;
  const sorteio = () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; };
  const primeiros = {};
  let pontoVence = 0;
  for (let k = 0; k < rodadas; k++) {
    const amostra = vendas.map(() => vendas[Math.floor(sorteio() * vendas.length)]);
    const [primeira] = alavancas(amostra, reunioes);
    primeiros[primeira.nome] = (primeiros[primeira.nome] ?? 0) + 1;
    if (valorDoPonto(amostra, reunioes) > primeira.receita) pontoVence++;
  }
  return { primeiros: Object.fromEntries(Object.entries(primeiros).sort((a, b) => b[1] - a[1]).map(([n, q]) => [n, q / rodadas])), pontoVence: pontoVence / rodadas };
}
