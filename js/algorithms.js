"use strict";

function obterAdjacencias(grafo) {
  if (!grafo || typeof grafo.obterListaAdjacencia !== "function") {
    throw new Error("O grafo informado é inválido.");
  }

  const adjacencias = new Map();
  for (const [id, vizinhos] of grafo.obterListaAdjacencia()) {
    adjacencias.set(
      id,
      Array.from(new Set(vizinhos)).sort((a, b) => a - b)
    );
  }
  return adjacencias;
}

function validarOrigem(adjacencias, idOrigem) {
  const origem = Number(idOrigem);
  if (!Number.isSafeInteger(origem) || !adjacencias.has(origem)) {
    throw new Error("A disciplina selecionada não foi encontrada.");
  }
  return origem;
}

// BFS: segue as arestas de pré-requisito para dependente, nível a nível.
function buscaEmLargura(grafo, idOrigem) {
  const adjacencias = obterAdjacencias(grafo);
  const origem = validarOrigem(adjacencias, idOrigem);

  const fila = [origem];
  const ordem = [];
  const niveis = [];
  const distancias = new Map([[origem, 0]]);
  const pais = new Map([[origem, null]]);
  const arestasArvore = [];

  for (let indice = 0; indice < fila.length; indice += 1) {
    const atual = fila[indice];
    const distancia = distancias.get(atual);

    ordem.push(atual);
    if (!niveis[distancia]) {
      niveis[distancia] = [];
    }
    niveis[distancia].push(atual);

    for (const vizinho of adjacencias.get(atual)) {
      if (distancias.has(vizinho)) {
        continue;
      }

      distancias.set(vizinho, distancia + 1);
      pais.set(vizinho, atual);
      arestasArvore.push([atual, vizinho]);
      fila.push(vizinho);
    }
  }

  return {
    tipo: "bfs",
    origem,
    ordem,
    niveis,
    distancias,
    pais,
    arestasArvore
  };
}

globalThis.Algoritmos = Object.freeze({
  buscaEmLargura
});
