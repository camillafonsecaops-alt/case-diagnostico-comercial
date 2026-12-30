import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { lerCsv } from '../src/csv.js';
import { faixa, alavancas, valorDoPonto, firmezaDaOrdem } from '../src/decisao.js';
import { avaliar } from '../src/avaliar-ia.js';
import motivo from '../hubspot/motivo-da-perda.cjs';

const vendas = lerCsv('dados/vendas.csv');
const reunioes = lerCsv('dados/reunioes.csv');
const NOTAS = 'Disse que o valor ficou acima do que separou para o ano e vai pensar.';
const env = { IA_URL: 'https://exemplo.invalid', IA_CHAVE: 'x', IA_MODELO: 'm' };
const responde = (conteudo, status = 200) => async () => ({ ok: status < 400, status, json: async () => ({ choices: [{ message: { content: conteudo } }] }) });
const evento = { inputFields: { anotacoes_reuniao: NOTAS } };

test('a faixa fica mais larga quando há menos casos', () => {
  const poucos = faixa(5, 20), muitos = faixa(50, 200);
  assert.ok(poucos.ate - poucos.de > muitos.ate - muitos.de);
  assert.equal(faixa(0, 0), null);
});

test('todas as alavancas usam a mesma régua: dobrar a parcela dobra a receita', () => {
  const a = alavancas(vendas, reunioes, { parcela: 0.2 }), b = alavancas(vendas, reunioes, { parcela: 0.4 });
  a.forEach((x, i) => assert.ok(Math.abs(b[i].receita - 2 * x.receita) < 1e-6));
});

test('conta manual do volume de tráfego', () => {
  const [volume] = alavancas(vendas, reunioes);
  const receita = vendas.filter((v) => v.fonte === 'Tráfego pago').reduce((t, v) => t + +v.valor, 0);
  const quedaMes = (50 + 48) / 2 - (30 + 28 + 27) / 3;
  assert.ok(Math.abs(volume.receita - quedaMes * 6 / 3 * (150 / 209) * (receita / 150)) < 0.01);
});

test('a tese do README vale para a base publicada', () => {
  const lista = alavancas(vendas, reunioes);
  assert.ok(valorDoPonto(vendas, reunioes) > lista[0].receita);
  const f = firmezaDaOrdem(vendas, reunioes, { rodadas: 500 });
  assert.ok(f.primeiros[lista[0].nome] < 0.8, 'a ordem entre as duas primeiras não é firme');
});

test('IA: trecho inventado, motivo fora da lista e JSON quebrado vão para revisão', () => {
  assert.equal(motivo.conferir({ motivo: 'preco', trecho: 'achou muito caro mesmo' }, NOTAS).destino, 'revisar');
  assert.equal(motivo.conferir({ motivo: 'humor', trecho: 'o valor ficou acima' }, NOTAS).destino, 'revisar');
  assert.equal(motivo.conferir('não é json', NOTAS).destino, 'revisar');
  assert.equal(motivo.conferir({ motivo: 'preco', trecho: 'O VALOR ficou  acima' }, NOTAS).destino, 'gravar');
});

test('ação do workflow: grava com prova, devolve erro passageiro e não insiste em erro definitivo', async () => {
  const boa = JSON.stringify({ motivo: 'preco', trecho: 'o valor ficou acima do que separou' });
  assert.equal((await motivo.executar(evento, { env, buscar: responde(boa) })).destino, 'gravar');
  await assert.rejects(motivo.executar(evento, { env, buscar: responde('', 429) }), /429/);
  assert.equal((await motivo.executar(evento, { env, buscar: responde('', 401) })).destino, 'revisar');
  assert.equal((await motivo.executar({ inputFields: {} }, { env, buscar: () => assert.fail('não deveria chamar') })).destino, 'revisar');
});

test('avaliação separa o erro barrado do erro que passou', () => {
  const r = avaliar(JSON.parse(readFileSync('dados/reunioes-exemplo.json', 'utf8')));
  assert.deepEqual([r.gravados, r.paraRevisao, r.gravadosCertos], [6, 2, 5]);
  assert.deepEqual([r.errosBarrados, r.errosQuePassaram], [['R3'], ['R7']]);
});
