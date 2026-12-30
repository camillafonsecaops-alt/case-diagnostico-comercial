// Leitura e escrita de CSV simples (separador ponto e vírgula, sem aspas).
import { readFileSync, writeFileSync } from 'node:fs';

export function lerCsv(caminho) {
  const [cabecalho, ...linhas] = readFileSync(caminho, 'utf8').trim().split(/\r?\n/);
  const colunas = cabecalho.split(';');
  return linhas.map((linha) => {
    const celulas = linha.split(';');
    return Object.fromEntries(colunas.map((c, i) => [c, celulas[i] ?? '']));
  });
}

export function gravarCsv(caminho, colunas, registros) {
  const linhas = registros.map((r) => colunas.map((c) => r[c] ?? '').join(';'));
  writeFileSync(caminho, [colunas.join(';'), ...linhas].join('\n') + '\n');
}
