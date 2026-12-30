// Mede a leitura por IA contra o gabarito humano. As respostas do arquivo são SIMULADAS:
// servem para exercitar a conferência, não para dizer que um modelo acerta tanto.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import motivo from '../hubspot/motivo-da-perda.cjs';

export function avaliar(casos) {
  const lidos = casos.map((c) => ({ ...c, saida: motivo.conferir(c.resposta, c.anotacoes) }));
  const gravados = lidos.filter((c) => c.saida.destino === 'gravar');
  const errado = (c) => c.resposta.motivo !== c.certo;
  return {
    total: casos.length,
    gravados: gravados.length,
    paraRevisao: lidos.length - gravados.length,
    gravadosCertos: gravados.filter((c) => !errado(c)).length,
    errosBarrados: lidos.filter((c) => c.saida.destino === 'revisar' && errado(c)).map((c) => c.id),
    errosQuePassaram: gravados.filter(errado).map((c) => c.id),
  };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const casos = JSON.parse(readFileSync('dados/reunioes-exemplo.json', 'utf8'));
  console.table(casos.map((c) => { const s = motivo.conferir(c.resposta, c.anotacoes); return { id: c.id, certo: c.certo, sugerido: c.resposta.motivo, destino: s.destino, porque: s.porque }; }));
  console.log(avaliar(casos));
}
