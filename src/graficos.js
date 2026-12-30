// Gráficos em SVG, sem dependências. Regra: rótulo em toda barra, legenda de cor e ordem decrescente.
import { writeFileSync } from 'node:fs';
import { lerCsv } from './csv.js';
import { porCampo, funilPorFonte } from './diagnostico.js';
import { alavancas, valorDoPonto, faixa } from './decisao.js';

const AZUL = '#3548D4', CINZA = '#B4BCCB', VERMELHO = '#D9472B', TINTA = '#1B2236', APOIO = '#667085';

export function barras({ titulo, apoio, itens, legenda }) {
  const L = 720, x0 = 190, topo = 112, passo = 42, maximo = Math.max(...itens.map((i) => i.valor), 1);
  const A = topo + itens.length * passo + 14;
  const t = (x, y, s, txt, extra = '') => `<text x="${x}" y="${y}" font-size="${s}" ${extra}>${txt}</text>`;
  let x = 24;
  const leg = legenda.map(([cor, nome]) => {
    const g = `<rect x="${x}" y="78" width="12" height="12" rx="2" fill="${cor}"/>` + t(x + 18, 89, 13, nome, `fill="${TINTA}"`);
    x += 38 + nome.length * 7.4; return g;
  }).join('');
  const corpo = itens.map((i, k) => {
    const y = topo + k * passo, w = Math.max(3, (i.valor / maximo) * 370);
    return t(x0 - 10, y + 20, 14, i.nome, `text-anchor="end" fill="${TINTA}"`)
      + `<rect x="${x0}" y="${y}" width="${w.toFixed(1)}" height="28" rx="3" fill="${i.cor}"/>`
      + t(x0 + w + 8, y + 20, 14, i.rotulo, `font-weight="700" fill="${TINTA}"`);
  }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${L} ${A}" font-family="Arial, sans-serif" role="img" aria-label="${titulo}">`
    + `<rect width="${L}" height="${A}" fill="#FFFFFF"/>` + t(24, 34, 20, titulo, `font-weight="700" fill="${TINTA}"`)
    + t(24, 58, 13, apoio, `fill="${APOIO}"`) + leg + corpo + '</svg>\n';
}

const vendas = lerCsv('dados/vendas.csv');
const funil = funilPorFonte(vendas, lerCsv('dados/reunioes.csv'));
const perfis = porCampo(vendas, 'perfil');
const sem = funil.reduce((s, f) => s + f.semVenda, 0);
const total = (c) => funil.reduce((s, f) => s + f[c], 0);

writeFileSync('imagens/quem-compra.svg', barras({
  titulo: `${perfis[0].nome} traz ${perfis[0].participacao}% da receita`,
  apoio: 'Participação na receita, por perfil de cliente. Dados fictícios.',
  legenda: [[AZUL, 'Perfil que mais compra'], [CINZA, 'Demais perfis']],
  itens: perfis.map((p, i) => ({ nome: p.nome, valor: p.participacao, rotulo: `${p.participacao}%`, cor: i ? CINZA : AZUL })),
}));
writeFileSync('imagens/o-que-trava.svg', barras({
  titulo: `${sem} reuniões aconteceram e não viraram venda`,
  apoio: `O que houve com as ${total('agendadas')} reuniões agendadas. Dados fictícios.`,
  legenda: [[VERMELHO, 'Ponto de atenção'], [AZUL, 'Resultado'], [CINZA, 'Comparação']],
  itens: [
    { nome: 'Realizada, sem venda', valor: sem, cor: VERMELHO },
    { nome: 'Faltou', valor: total('faltas'), cor: CINZA },
    { nome: 'Virou venda', valor: total('vendas'), cor: AZUL },
    { nome: 'Sem registro', valor: total('semRegistro'), cor: CINZA },
  ].sort((a, b) => b.valor - a.valor).map((i) => ({ ...i, rotulo: String(i.valor) })),
}));

// Valor de cada alavanca, com o ponto de conversão como comparação.
const reunioes = lerCsv('dados/reunioes.csv');
const mil = (n) => `R$ ${Math.round(n / 1000)} mil`;
const lista = [
  { nome: '1 ponto de conversão', receita: valorDoPonto(vendas, reunioes), cor: AZUL },
  ...alavancas(vendas, reunioes).map((x) => ({ ...x, cor: CINZA })),
].sort((a, b) => b.receita - a.receita);
writeFileSync('imagens/alavancas.svg', barras({
  titulo: 'Vale descobrir por que a venda se perde',
  apoio: 'Receita estimada em seis meses. Cinza: fechar um terço da distância até a referência. Dados fictícios.',
  legenda: [[AZUL, 'Referência: valor de um ponto'], [CINZA, 'Alavancas, com a mesma régua']],
  itens: lista.map((x) => ({ nome: x.nome, valor: x.receita, rotulo: mil(x.receita), cor: x.cor })),
}));

// Conversão com a faixa de 95%: o traço mostra onde o percentual real pode estar.
function faixas({ titulo, apoio, itens }) {
  const x0 = 190, escala = 400 / 0.45, topo = 112, passo = 52, A = topo + itens.length * passo + 14;
  const t = (x, y, s, txt, extra = '') => `<text x="${x.toFixed(1)}" y="${y}" font-size="${s}" ${extra}>${txt}</text>`;
  const corpo = itens.map((i, k) => {
    const y = topo + k * passo + 14, px = (v) => x0 + v * escala, p = (v) => Math.round(v * 100);
    return t(x0 - 10, y + 5, 14, i.nome, `text-anchor="end" fill="${TINTA}"`)
      + `<line x1="${px(i.f.de).toFixed(1)}" x2="${px(i.f.ate).toFixed(1)}" y1="${y}" y2="${y}" stroke="${CINZA}" stroke-width="8" stroke-linecap="round"/>`
      + `<circle cx="${px(i.f.valor).toFixed(1)}" cy="${y}" r="7" fill="${AZUL}"/>`
      + t(px(i.f.ate) + 14, y + 5, 14, `${p(i.f.valor)}% (entre ${p(i.f.de)}% e ${p(i.f.ate)}%)`, `font-weight="700" fill="${TINTA}"`)
      + t(x0 - 10, y + 23, 12, `${i.vendas} de ${i.realizadas}`, `text-anchor="end" fill="${APOIO}"`);
  }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 ${A}" font-family="Arial, sans-serif" role="img" aria-label="${titulo}"><rect width="800" height="${A}" fill="#FFFFFF"/>`
    + t(24, 34, 20, titulo, `font-weight="700" fill="${TINTA}"`) + t(24, 58, 13, apoio, `fill="${APOIO}"`)
    + `<circle cx="30" cy="84" r="6" fill="${AZUL}"/>` + t(42, 89, 13, 'Conversão observada', `fill="${TINTA}"`)
    + `<rect x="196" y="80" width="24" height="8" rx="4" fill="${CINZA}"/>` + t(228, 89, 13, 'Faixa provável (95%)', `fill="${TINTA}"`) + corpo + '</svg>\n';
}
writeFileSync('imagens/conversao.svg', faixas({
  titulo: 'A base não separa outbound de tráfego pago',
  apoio: 'Vendas sobre reuniões realizadas, por fonte. Dados fictícios.',
  itens: funil.map((f) => ({ nome: f.fonte, vendas: f.vendas, realizadas: f.realizadas, f: faixa(f.vendas, f.realizadas) })),
}));
console.log('4 gráficos gravados em imagens/.');
