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
