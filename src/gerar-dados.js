// Gera uma base fictícia e sempre igual (semente fixa), só para demonstrar o método.
// Nenhum número aqui vem do case original.
import { fileURLToPath } from 'node:url';
import { gravarCsv } from './csv.js';

function sorteador(semente) {
  let s = semente;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

const FONTES = {
  Outbound: { vendas: 24, agendadas: [40, 42, 38, 45, 41, 44], falta: 0.15, premium: 0.6 },
  'Tráfego pago': { vendas: 18, agendadas: [50, 48, 30, 28, 27, 26], falta: 0.25, premium: 0.25 },
  Recuperação: { vendas: 12, agendadas: [9, 10, 8, 11, 10, 9], falta: 0.12, premium: 0.4 },
  Carteira: { vendas: 36, agendadas: null, premium: 0.3 },
  Indicação: { vendas: 10, agendadas: null, premium: 0.5 },
};
const PERFIS = [['Prestador de serviço', 0.55], ['Consultoria', 0.75], ['Comércio local', 0.85], ['Outros', 1]];
const VENDEDORES = [['Vendedor A', 0.3], ['Vendedor B', 0.5], ['Vendedor C', 0.65], ['Vendedor D', 0.8], ['Vendedor E', 0.9], ['Vendedor F', 1]];
const CANAIS = [['WhatsApp', 0.45], ['Ligação', 0.75], ['E-mail', 0.88], ['', 1]];
const MESES = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun'];

export function gerar(semente = 2026) {
  const r = sorteador(semente);
  const escolher = (lista) => { const x = r(); return lista.find(([, limite]) => x <= limite)[0]; };
  const vendas = [];
  const reunioes = [];
  for (const [fonte, cfg] of Object.entries(FONTES)) {
    for (let i = 0; i < cfg.vendas; i++) {
      const premium = r() < cfg.premium;
      vendas.push({
        id: `V${String(vendas.length + 1).padStart(3, '0')}`,
        fonte,
        perfil: escolher(PERFIS),
        vendedor: escolher(VENDEDORES),
        canal: escolher(CANAIS),
        premium: premium ? 'sim' : 'não',
        valor: Math.round((premium ? 26000 + r() * 12000 : 4000 + r() * 9000) / 100) * 100,
        ciclo_dias: 2 + Math.floor(r() * 30),
      });
    }
    if (!cfg.agendadas) continue;
    cfg.agendadas.forEach((agendadas, i) => {
      const faltas = Math.round(agendadas * cfg.falta * (0.8 + r() * 0.4));
      const semRegistro = MESES[i] === 'Jun' ? 3 : 0;
      reunioes.push({ fonte, mes: MESES[i], agendadas, realizadas: agendadas - faltas - semRegistro, faltas, sem_registro: semRegistro });
    });
  }
  return { vendas, reunioes };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { vendas, reunioes } = gerar();
  gravarCsv('dados/vendas.csv', ['id', 'fonte', 'perfil', 'vendedor', 'canal', 'premium', 'valor', 'ciclo_dias'], vendas);
  gravarCsv('dados/reunioes.csv', ['fonte', 'mes', 'agendadas', 'realizadas', 'faltas', 'sem_registro'], reunioes);
  console.log(`${vendas.length} vendas e ${reunioes.length} linhas de reunião geradas.`);
}
