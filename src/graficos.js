// Gráficos em SVG, sem dependências. Regra: rótulo em toda barra, legenda de cor e ordem decrescente.
import { writeFileSync } from 'node:fs';
import { lerCsv } from './csv.js';
import { porCampo, funilPorFonte } from './diagnostico.js';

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
writeFileSync('imagens/conversao.svg', barras({
  titulo: `${funil[0].fonte} é a fonte que mais aproveita a reunião`,
  apoio: 'De cada 100 reuniões realizadas, quantas viraram venda. Dados fictícios.',
  legenda: [[AZUL, 'Maior conversão'], [CINZA, 'Demais fontes']],
  itens: funil.map((f, i) => ({ nome: f.fonte, valor: f.conversao, rotulo: `${f.conversao}% (${f.vendas} de ${f.realizadas})`, cor: i ? CINZA : AZUL })),
}));
console.log('3 gráficos gravados em imagens/.');
