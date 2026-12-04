"use strict";

const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const graphSource = readFileSync(
  path.join(__dirname, "../js/graph.js"),
  "utf8"
);
const algorithmsSource = readFileSync(
  path.join(__dirname, "../js/algorithms.js"),
  "utf8"
);

const context = vm.createContext({});
vm.runInContext(`${graphSource}\nglobalThis.Grafo = Grafo;`, context);
vm.runInContext(algorithmsSource, context);

const { Grafo, Algoritmos } = context;

function criarGradeExemplo() {
  const grafo = new Grafo();
  const ids = {};
  const nomes = [
    "Algoritmos 1",
    "Estrutura de Dados 1",
    "Estrutura de Dados 2",
    "Banco de Dados",
    "Cálculo 1",
    "Cálculo 2",
    "Projeto Integrador"
  ];

  for (const nome of nomes) {
    ids[nome] = grafo.adicionarDisciplina({ nome }).id;
  }

  const dependencias = [
    ["Algoritmos 1", "Estrutura de Dados 1"],
    ["Estrutura de Dados 1", "Estrutura de Dados 2"],
    ["Estrutura de Dados 1", "Banco de Dados"],
    ["Cálculo 1", "Cálculo 2"],
    ["Cálculo 2", "Estrutura de Dados 2"],
    ["Estrutura de Dados 2", "Projeto Integrador"]
  ];

  for (const [preRequisito, dependente] of dependencias) {
    grafo.adicionarPreRequisito(ids[dependente], ids[preRequisito]);
  }

  return { grafo, ids };
}

function criarGrafoComCiclos() {
  const grafo = new Grafo();
  const ids = {};
  for (const nome of ["Algoritmos 1", "Estrutura de Dados 1", "Cálculo 1", "Cálculo 2", "Ética"]) {
    ids[nome] = grafo.adicionarDisciplina({ nome }).id;
  }

  grafo.adicionarPreRequisito(ids["Estrutura de Dados 1"], ids["Algoritmos 1"]);
  grafo.adicionarPreRequisito(ids["Algoritmos 1"], ids["Estrutura de Dados 1"]);
  grafo.adicionarPreRequisito(ids["Cálculo 2"], ids["Cálculo 1"]);
  grafo.adicionarPreRequisito(ids["Cálculo 1"], ids["Cálculo 2"]);

  return { grafo, ids };
}

test("BFS percorre dependentes por níveis e calcula distâncias", () => {
  const { grafo, ids } = criarGradeExemplo();
  const resultado = Algoritmos.buscaEmLargura(grafo, ids["Algoritmos 1"]);

  assert.equal(resultado.origem, ids["Algoritmos 1"]);
  assert.deepEqual(
    Array.from(resultado.ordem),
    [
      ids["Algoritmos 1"],
      ids["Estrutura de Dados 1"],
      ids["Estrutura de Dados 2"],
      ids["Banco de Dados"],
      ids["Projeto Integrador"]
    ]
  );
  assert.deepEqual(Array.from(resultado.niveis[0]), [ids["Algoritmos 1"]]);
  assert.deepEqual(
    Array.from(resultado.niveis[1]),
    [ids["Estrutura de Dados 1"]]
  );
  assert.equal(resultado.distancias.get(ids["Estrutura de Dados 1"]), 1);
  assert.equal(resultado.distancias.get(ids["Estrutura de Dados 2"]), 2);
  assert.equal(resultado.distancias.get(ids["Banco de Dados"]), 2);
  assert.equal(resultado.distancias.get(ids["Projeto Integrador"]), 3);
  assert.equal(resultado.distancias.has(ids["Cálculo 1"]), false);
  assert.deepEqual(
    Array.from(resultado.arestasArvore, ([de, para]) => [de, para]),
    [
      [ids["Algoritmos 1"], ids["Estrutura de Dados 1"]],
      [ids["Estrutura de Dados 1"], ids["Estrutura de Dados 2"]],
      [ids["Estrutura de Dados 1"], ids["Banco de Dados"]],
      [ids["Estrutura de Dados 2"], ids["Projeto Integrador"]]
    ]
  );
});

test("BFS de uma disciplina sem dependentes retorna apenas a origem", () => {
  const { grafo, ids } = criarGradeExemplo();
  const resultado = Algoritmos.buscaEmLargura(grafo, ids["Projeto Integrador"]);

  assert.deepEqual(Array.from(resultado.ordem), [ids["Projeto Integrador"]]);
  assert.equal(resultado.niveis.length, 1);
});

test("BFS rejeita disciplina de origem inexistente", () => {
  const { grafo } = criarGradeExemplo();

  assert.throws(
    () => Algoritmos.buscaEmLargura(grafo, 999),
    /A disciplina selecionada não foi encontrada/
  );
});

test("DFS percorre a cadeia de pré-requisitos em profundidade", () => {
  const { grafo, ids } = criarGradeExemplo();
  const resultado = Algoritmos.buscaEmProfundidade(
    grafo,
    ids["Estrutura de Dados 2"]
  );

  assert.equal(resultado.direcao, "prerequisitos");
  assert.deepEqual(
    Array.from(resultado.ordem),
    [
      ids["Estrutura de Dados 2"],
      ids["Estrutura de Dados 1"],
      ids["Algoritmos 1"],
      ids["Cálculo 2"],
      ids["Cálculo 1"]
    ]
  );
  assert.equal(
    resultado.pais.get(ids["Estrutura de Dados 1"]),
    ids["Estrutura de Dados 2"]
  );
  assert.equal(resultado.pais.get(ids["Algoritmos 1"]), ids["Estrutura de Dados 1"]);
  assert.equal(resultado.pais.get(ids["Cálculo 1"]), ids["Cálculo 2"]);
  assert.equal(
    resultado.entrada.get(ids["Estrutura de Dados 2"]) <
      resultado.entrada.get(ids["Estrutura de Dados 1"]),
    true
  );
  assert.equal(
    resultado.saida.get(ids["Algoritmos 1"]) <
      resultado.saida.get(ids["Estrutura de Dados 1"]),
    true
  );
});

test("DFS aceita percorrer dependentes e rejeita direção inválida", () => {
  const { grafo, ids } = criarGradeExemplo();
  const resultado = Algoritmos.buscaEmProfundidade(
    grafo,
    ids["Algoritmos 1"],
    "dependentes"
  );

  assert.equal(resultado.direcao, "dependentes");
  assert.equal(resultado.ordem[1], ids["Estrutura de Dados 1"]);
  assert.throws(
    () => Algoritmos.buscaEmProfundidade(grafo, ids["Algoritmos 1"], "outra"),
    /A direção da DFS/
  );
});

test("ordenação topológica respeita todas as dependências", () => {
  const { grafo } = criarGradeExemplo();
  const resultado = Algoritmos.ordenacaoTopologica(grafo);

  assert.equal(resultado.possivel, true);
  assert.equal(resultado.restantes.length, 0);
  assert.equal(resultado.ordem.length, grafo.listarDisciplinas().length);

  const posicoes = new Map(resultado.ordem.map((id, indice) => [id, indice]));
  for (const [origem, destinos] of grafo.obterListaAdjacencia()) {
    for (const destino of destinos) {
      assert.equal(
        posicoes.get(origem) < posicoes.get(destino),
        true,
        `pré-requisito ${origem} deveria vir antes de ${destino}`
      );
    }
  }
});

test("ordenação topológica reporta os vértices que ficam em ciclos", () => {
  const { grafo, ids } = criarGrafoComCiclos();
  const resultado = Algoritmos.ordenacaoTopologica(grafo);

  assert.equal(resultado.possivel, false);
  assert.deepEqual(
    Array.from(resultado.restantes),
    [
      ids["Algoritmos 1"],
      ids["Estrutura de Dados 1"],
      ids["Cálculo 1"],
      ids["Cálculo 2"]
    ]
  );
  assert.deepEqual(Array.from(resultado.ordem), [ids["Ética"]]);
});

test("SCC identifica cada dependência circular separadamente", () => {
  const { grafo, ids } = criarGrafoComCiclos();
  const resultado = Algoritmos.componentesFortementeConexas(grafo);

  assert.equal(resultado.componentes.length, 3);
  assert.equal(resultado.ciclos.length, 2);
  assert.deepEqual(
    Array.from(resultado.ciclos, (idsCiclo) => Array.from(idsCiclo)),
    [
      [ids["Algoritmos 1"], ids["Estrutura de Dados 1"]],
      [ids["Cálculo 1"], ids["Cálculo 2"]]
    ]
  );
  assert.equal(
    resultado.componentes.some(
      (componente) => componente.ids.length === 1 && componente.ids[0] === ids["Ética"]
    ),
    true
  );
});

test("SCC de um grafo acíclico retorna apenas componentes unitárias", () => {
  const { grafo } = criarGradeExemplo();
  const resultado = Algoritmos.componentesFortementeConexas(grafo);

  assert.equal(resultado.ciclos.length, 0);
  assert.equal(resultado.componentes.length, grafo.listarDisciplinas().length);
  assert.equal(
    resultado.componentes.every((componente) => componente.ids.length === 1),
    true
  );
});

test("identifica pré-requisitos com vários dependentes e seu alcance", () => {
  const { grafo, ids } = criarGradeExemplo();
  const impacto = Algoritmos.identificarPreRequisitosImpacto(grafo);
  const porId = new Map(impacto.map((item) => [item.id, item]));

  assert.equal(porId.get(ids["Estrutura de Dados 1"]).diretos, 2);
  assert.equal(porId.get(ids["Estrutura de Dados 1"]).alcancaveis, 3);
  assert.equal(porId.get(ids["Algoritmos 1"]).diretos, 1);
  assert.equal(porId.get(ids["Algoritmos 1"]).alcancaveis, 4);
  assert.equal(porId.get(ids["Cálculo 1"]).alcancaveis, 3);
  assert.equal(porId.has(ids["Projeto Integrador"]), false);
  assert.equal(impacto[0].id, ids["Estrutura de Dados 1"]);
});

test("impacto não entra em loop com dependências circulares", () => {
  const { grafo, ids } = criarGrafoComCiclos();
  const impacto = Algoritmos.identificarPreRequisitosImpacto(grafo);
  const porId = new Map(impacto.map((item) => [item.id, item]));

  assert.equal(porId.get(ids["Algoritmos 1"]).diretos, 1);
  assert.equal(porId.get(ids["Algoritmos 1"]).alcancaveis, 1);
  assert.equal(porId.get(ids["Estrutura de Dados 1"]).diretos, 1);
  assert.equal(porId.get(ids["Estrutura de Dados 1"]).alcancaveis, 1);
  assert.equal(porId.has(ids["Ética"]), false);
});

test("algoritmos funcionam com grafo vazio", () => {
  const grafo = new Grafo();
  const topologica = Algoritmos.ordenacaoTopologica(grafo);
  const scc = Algoritmos.componentesFortementeConexas(grafo);
  const impacto = Algoritmos.identificarPreRequisitosImpacto(grafo);

  assert.equal(topologica.possivel, true);
  assert.deepEqual(Array.from(topologica.ordem), []);
  assert.deepEqual(Array.from(scc.componentes), []);
  assert.deepEqual(Array.from(impacto), []);
});
