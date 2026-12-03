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

function inverterAdjacencias(adjacencias) {
  const inversas = new Map(
    Array.from(adjacencias.keys(), (id) => [id, []])
  );

  for (const [origem, destinos] of adjacencias) {
    for (const destino of destinos) {
      if (!inversas.has(destino)) {
        inversas.set(destino, []);
      }
      inversas.get(destino).push(origem);
    }
  }

  for (const vizinhos of inversas.values()) {
    vizinhos.sort((a, b) => a - b);
  }
  return inversas;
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

// DFS: por padrão percorre o grafo transposto para visitar a cadeia de pré-requisitos.
function buscaEmProfundidade(grafo, idOrigem, direcao = "prerequisitos") {
  if (direcao !== "prerequisitos" && direcao !== "dependentes") {
    throw new Error("A direção da DFS deve ser 'prerequisitos' ou 'dependentes'.");
  }

  const adjacenciasOriginais = obterAdjacencias(grafo);
  const origem = validarOrigem(adjacenciasOriginais, idOrigem);
  const adjacencias = direcao === "prerequisitos"
    ? inverterAdjacencias(adjacenciasOriginais)
    : adjacenciasOriginais;

  const ordem = [];
  const posOrdem = [];
  const entrada = new Map();
  const saida = new Map();
  const pais = new Map();
  const arestasArvore = [];
  const pilha = [{ id: origem, indice: 0 }];
  let tempo = 1;

  entrada.set(origem, tempo);
  pais.set(origem, null);
  ordem.push(origem);

  while (pilha.length > 0) {
    const topo = pilha[pilha.length - 1];
    const vizinhos = adjacencias.get(topo.id);

    if (topo.indice < vizinhos.length) {
      const vizinho = vizinhos[topo.indice];
      topo.indice += 1;

      if (entrada.has(vizinho)) {
        continue;
      }

      tempo += 1;
      entrada.set(vizinho, tempo);
      pais.set(vizinho, topo.id);
      ordem.push(vizinho);
      arestasArvore.push([topo.id, vizinho]);
      pilha.push({ id: vizinho, indice: 0 });
    } else {
      tempo += 1;
      saida.set(topo.id, tempo);
      posOrdem.push(topo.id);
      pilha.pop();
    }
  }

  return {
    tipo: "dfs",
    origem,
    direcao,
    ordem,
    posOrdem,
    entrada,
    saida,
    pais,
    arestasArvore
  };
}

globalThis.Algoritmos = Object.freeze({
  buscaEmLargura,
  buscaEmProfundidade
});
