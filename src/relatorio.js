import { lerCsv } from './csv.js';
import { porCampo, funilPorFonte, pesoPremium, concentracao, antesDepois, lacunas } from './diagnostico.js';
import { alavancas, valorDoPonto, firmezaDaOrdem } from './decisao.js';

const vendas = lerCsv('dados/vendas.csv');
const reunioes = lerCsv('dados/reunioes.csv');

console.log('\n1. Quem compra');
console.table(porCampo(vendas, 'perfil'));
console.log('2. De onde vem a venda');
console.table(porCampo(vendas, 'fonte'));
console.log('3. Onde dá para vender mais');
const p = pesoPremium(vendas);
console.log(`O produto premium está em ${p.nasVendas}% das vendas e em ${p.naReceita}% da receita.`);
console.table(p.porFonte);
console.log('4. Quem vende');
const c = concentracao(vendas);
console.log(`${c.nomes.join(', ')} trazem ${c.participacao}% da receita.`);
console.log('\n5. O que trava');
console.table(funilPorFonte(vendas, reunioes));
const t = antesDepois(reunioes, 'Tráfego pago', 'Mar', ['Jun']);
console.log(`Tráfego pago: média de ${t.antes} reuniões por mês até fevereiro e ${t.depois} de março a maio.`);
console.log('\nO que a base não responde');
console.table(lacunas(vendas, reunioes));

const reais = (n) => `R$ ${Math.round(n).toLocaleString('pt-BR')}`;
const cem = (n) => `${Math.round(n * 100)}%`;
console.log('\n6. Por onde começar');
console.table(alavancas(vendas, reunioes).map((x) => ({ alavanca: x.nome, receita: reais(x.receita) })));
console.log(`Cada ponto de conversão vale ${reais(valorDoPonto(vendas, reunioes))}.`);
const f = firmezaDaOrdem(vendas, reunioes);
console.log('Em 5.000 sorteios, quem fica em primeiro entre as alavancas:', Object.fromEntries(Object.entries(f.primeiros).map(([n, q]) => [n, cem(q)])));
console.log(`Um ponto de conversão supera a primeira alavanca, na régua de um terço, em ${cem(f.pontoVence)} deles.`);
