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

function inserirOrdenado(lista, valor) {
  let inicio = 0;
  let fim = lista.length;

  while (inicio < fim) {
    const meio = Math.floor((inicio + fim) / 2);
    if (lista[meio] < valor) {
      inicio = meio + 1;
    } else {
      fim = meio;
    }
  }
  lista.splice(inicio, 0, valor);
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

// Ordenação topológica de Kahn: remove vértices de grau de entrada zero.
function ordenacaoTopologica(grafo) {
  const adjacencias = obterAdjacencias(grafo);
  const ids = Array.from(adjacencias.keys()).sort((a, b) => a - b);
  const grausEntrada = new Map(ids.map((id) => [id, 0]));

  for (const destinos of adjacencias.values()) {
    for (const destino of destinos) {
      grausEntrada.set(destino, grausEntrada.get(destino) + 1);
    }
  }

  const disponiveis = ids.filter((id) => grausEntrada.get(id) === 0);
  const ordem = [];

  while (disponiveis.length > 0) {
    const atual = disponiveis.shift();
    ordem.push(atual);

    for (const destino of adjacencias.get(atual)) {
      const grau = grausEntrada.get(destino) - 1;
      grausEntrada.set(destino, grau);
      if (grau === 0) {
        inserirOrdenado(disponiveis, destino);
      }
    }
  }

  const verticesOrdenados = new Set(ordem);
  const restantes = ids.filter((id) => !verticesOrdenados.has(id));

  return {
    tipo: "topologica",
    ordem,
    possivel: restantes.length === 0,
    restantes
  };
}

// SCC de Kosaraju: duas buscas em profundidade, uma no grafo e outra no transposto.
function componentesFortementeConexas(grafo) {
  const adjacencias = obterAdjacencias(grafo);
  const inversas = inverterAdjacencias(adjacencias);
  const ids = Array.from(adjacencias.keys()).sort((a, b) => a - b);

  const visitados = new Set();
  const finalizacao = [];

  for (const inicio of ids) {
    if (visitados.has(inicio)) {
      continue;
    }

    const pilha = [{ id: inicio, indice: 0 }];
    visitados.add(inicio);

    while (pilha.length > 0) {
      const topo = pilha[pilha.length - 1];
      const vizinhos = adjacencias.get(topo.id);

      if (topo.indice < vizinhos.length) {
        const vizinho = vizinhos[topo.indice];
        topo.indice += 1;

        if (!visitados.has(vizinho)) {
          visitados.add(vizinho);
          pilha.push({ id: vizinho, indice: 0 });
        }
      } else {
        finalizacao.push(topo.id);
        pilha.pop();
      }
    }
  }

  const atribuidos = new Set();
  const componentes = [];

  for (let indice = finalizacao.length - 1; indice >= 0; indice -= 1) {
    const inicio = finalizacao[indice];
    if (atribuidos.has(inicio)) {
      continue;
    }

    const idsComponente = [];
    const pilha = [inicio];
    atribuidos.add(inicio);

    while (pilha.length > 0) {
      const atual = pilha.pop();
      idsComponente.push(atual);

      for (const vizinho of inversas.get(atual)) {
        if (!atribuidos.has(vizinho)) {
          atribuidos.add(vizinho);
          pilha.push(vizinho);
        }
      }
    }

    idsComponente.sort((a, b) => a - b);
    const possuiAutoAresta = adjacencias.get(idsComponente[0]).includes(idsComponente[0]);
    componentes.push({
      ids: idsComponente,
      ciclo: idsComponente.length > 1 || possuiAutoAresta
    });
  }

  componentes.sort((a, b) => a.ids[0] - b.ids[0]);
  const ciclos = componentes
    .filter((componente) => componente.ciclo)
    .map((componente) => componente.ids);

  return {
    tipo: "scc",
    componentes,
    ciclos
  };
}

// Conta dependentes diretos e o alcance total de cada pré-requisito.
function identificarPreRequisitosImpacto(grafo) {
  const adjacencias = obterAdjacencias(grafo);
  const impacto = [];

  for (const [id, dependentes] of adjacencias) {
    if (dependentes.length === 0) {
      continue;
    }

    const alcancados = new Set();
    const fila = [id];

    for (let indice = 0; indice < fila.length; indice += 1) {
      for (const vizinho of adjacencias.get(fila[indice])) {
        if (vizinho === id || alcancados.has(vizinho)) {
          continue;
        }
        alcancados.add(vizinho);
        fila.push(vizinho);
      }
    }

    impacto.push({
      id,
      diretos: dependentes.length,
      alcancaveis: alcancados.size
    });
  }

  return impacto.sort((a, b) => (
    b.diretos - a.diretos
    || b.alcancaveis - a.alcancaveis
    || a.id - b.id
  ));
}

globalThis.Algoritmos = Object.freeze({
  buscaEmLargura,
  buscaEmProfundidade,
  ordenacaoTopologica,
  componentesFortementeConexas,
  identificarPreRequisitosImpacto
});
