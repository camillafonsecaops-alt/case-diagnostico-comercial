import test from 'node:test';
import assert from 'node:assert/strict';
import { gerar } from '../src/gerar-dados.js';
import { lerCsv } from '../src/csv.js';
import { percentual, media, porCampo, funilPorFonte, pesoPremium, concentracao, antesDepois, lacunas } from '../src/diagnostico.js';

const v = (fonte, valor, extra = {}) => ({ fonte, valor, perfil: 'P', vendedor: 'A', canal: 'Ligação', premium: 'não', ...extra });

test('arredonda pela regra comum e não divide por zero', () => {
  assert.equal(percentual(4211, 10000), 42);
  assert.equal(percentual(425, 1000), 43);
  assert.equal(percentual(1, 0), null);
  assert.equal(media([], 'valor'), null);
});

test('agrupa em ordem decrescente e separa o que não tem registro', () => {
  const r = porCampo([v('X', 100), v('Y', 300, { canal: '' })], 'canal');
  assert.deepEqual(r.map((x) => [x.nome, x.participacao]), [['Sem registro', 75], ['Ligação', 25]]);
});

test('conversão usa realizadas e falta usa agendadas', () => {
  const [f] = funilPorFonte([v('X', 1), v('X', 1)], [{ fonte: 'X', mes: 'Jan', agendadas: 20, realizadas: 10, faltas: 8, sem_registro: 2 }]);
  assert.equal(f.conversao, 20);
  assert.equal(f.taxaFalta, 40);
  assert.equal(f.semVenda, 8);
});

test('peso do premium é medido em vendas e em receita', () => {
  const p = pesoPremium([v('X', 900, { premium: 'sim' }), v('X', 100)]);
  assert.deepEqual([p.nasVendas, p.naReceita], [50, 90]);
});

test('mês parcial fica fora da comparação antes e depois', () => {
  const m = [['Jan', 10], ['Fev', 20], ['Mar', 6], ['Jun', 0]].map(([mes, agendadas]) => ({ fonte: 'X', mes, agendadas }));
  assert.deepEqual(antesDepois(m, 'X', 'Mar', ['Jun']), { antes: 15, depois: 6 });
  assert.throws(() => antesDepois(m, 'X', 'Jan'));
});

test('a base publicada fecha: agendadas = realizadas + faltas + sem registro', () => {
  const vendas = lerCsv('dados/vendas.csv');
  const reunioes = lerCsv('dados/reunioes.csv');
  for (const r of reunioes) assert.equal(+r.agendadas, +r.realizadas + +r.faltas + +r.sem_registro);
  for (const f of funilPorFonte(vendas, reunioes)) assert.ok(f.semVenda >= 0);
  assert.equal(porCampo(vendas, 'fonte').reduce((s, x) => s + x.vendas, 0), vendas.length);
  assert.ok(concentracao(vendas).participacao <= 100);
  assert.ok(lacunas(vendas, reunioes).reunioesSemRegistro > 0);
});

test('a geração é reproduzível', () => {
  assert.deepEqual(gerar(1), gerar(1));
});
