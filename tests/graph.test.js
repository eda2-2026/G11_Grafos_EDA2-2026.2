"use strict";

const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const source = readFileSync(
  path.join(__dirname, "../js/graph.js"),
  "utf8"
);
const context = vm.createContext({});
vm.runInContext(`${source}\nglobalThis.Grafo = Grafo;`, context);
const { Grafo } = context;

test("cadastra disciplina normalizando os campos", () => {
  const grafo = new Grafo();

  const disciplina = grafo.adicionarDisciplina({
    nome: "  Algoritmos  ",
    codigo: "  ALG  ",
    periodo: "3"
  });

  assert.equal(disciplina.nome, "Algoritmos");
  assert.equal(disciplina.codigo, "ALG");
  assert.equal(disciplina.periodo, 3);
  assert.equal(grafo.listarDisciplinas().length, 1);
});

test("edita disciplina mantendo seu identificador", () => {
  const grafo = new Grafo();
  const criada = grafo.adicionarDisciplina({ nome: "Algoritmos", codigo: "ALG" });

  const atualizada = grafo.atualizarDisciplina(criada.id, {
    nome: "Algoritmos e Programação",
    codigo: "ALG",
    periodo: "2"
  });

  assert.equal(atualizada.id, criada.id);
  assert.equal(atualizada.nome, "Algoritmos e Programação");
  assert.equal(atualizada.periodo, 2);
});

test("rejeita códigos duplicados sem diferenciar maiúsculas", () => {
  const grafo = new Grafo();
  grafo.adicionarDisciplina({ nome: "Algoritmos", codigo: "ALG" });

  assert.throws(
    () => grafo.adicionarDisciplina({ nome: "Outra", codigo: "alg" }),
    /Já existe uma disciplina com esse código/
  );
});

test("valida nome e período e exclui disciplinas", () => {
  const grafo = new Grafo();

  assert.throws(
    () => grafo.adicionarDisciplina({ nome: "  " }),
    /Informe o nome/
  );
  assert.throws(
    () => grafo.adicionarDisciplina({ nome: "Algoritmos", periodo: "2.5" }),
    /número inteiro entre 1 e 20/
  );

  const criada = grafo.adicionarDisciplina({ nome: "Algoritmos" });
  grafo.removerDisciplina(criada.id);
  assert.equal(grafo.obterDisciplina(criada.id), null);
  assert.equal(grafo.listarDisciplinas().length, 0);
});

test("cadastra e lista pré-requisitos no sentido correto", () => {
  const grafo = new Grafo();
  const fundamentos = grafo.adicionarDisciplina({ nome: "Fundamentos" });
  const algoritmos = grafo.adicionarDisciplina({ nome: "Algoritmos" });

  grafo.adicionarPreRequisito(algoritmos.id, fundamentos.id);

  assert.equal(grafo.listarPreRequisitos(algoritmos.id)[0].id, fundamentos.id);
  assert.equal(grafo.listarPreRequisitos(fundamentos.id).length, 0);
});

test("rejeita pré-requisito próprio e duplicado", () => {
  const grafo = new Grafo();
  const fundamentos = grafo.adicionarDisciplina({ nome: "Fundamentos" });
  const algoritmos = grafo.adicionarDisciplina({ nome: "Algoritmos" });
  grafo.adicionarPreRequisito(algoritmos.id, fundamentos.id);

  assert.throws(
    () => grafo.adicionarPreRequisito(fundamentos.id, fundamentos.id),
    /não pode ser pré-requisito dela mesma/
  );
  assert.throws(
    () => grafo.adicionarPreRequisito(algoritmos.id, fundamentos.id),
    /já está cadastrado/
  );
});

test("remove pré-requisito e limpa relações ao excluir disciplina", () => {
  const grafo = new Grafo();
  const fundamentos = grafo.adicionarDisciplina({ nome: "Fundamentos" });
  const algoritmos = grafo.adicionarDisciplina({ nome: "Algoritmos" });
  grafo.adicionarPreRequisito(algoritmos.id, fundamentos.id);

  grafo.removerPreRequisito(algoritmos.id, fundamentos.id);
  assert.equal(grafo.listarPreRequisitos(algoritmos.id).length, 0);

  grafo.adicionarPreRequisito(algoritmos.id, fundamentos.id);
  grafo.removerDisciplina(fundamentos.id);
  assert.equal(grafo.listarPreRequisitos(algoritmos.id).length, 0);
});

test("expõe lista de adjacência direcionada incluindo vértices isolados", () => {
  const grafo = new Grafo();
  const fundamentos = grafo.adicionarDisciplina({ nome: "Fundamentos" });
  const algoritmos = grafo.adicionarDisciplina({ nome: "Algoritmos" });
  const banco = grafo.adicionarDisciplina({ nome: "Banco de Dados" });
  grafo.adicionarPreRequisito(algoritmos.id, fundamentos.id);

  const lista = grafo.obterListaAdjacencia();
  assert.equal(lista.size, 3);
  assert.equal(lista.get(fundamentos.id)[0], algoritmos.id);
  assert.equal(lista.get(algoritmos.id).length, 0);
  assert.equal(lista.get(banco.id).length, 0);
  assert.equal(grafo.obterVizinhos(fundamentos.id)[0], algoritmos.id);

  lista.get(fundamentos.id).pop();
  lista.delete(banco.id);
  assert.equal(grafo.obterVizinhos(fundamentos.id).length, 1);
  assert.equal(grafo.obterListaAdjacencia().has(banco.id), true);
});

test("rejeita consulta de adjacência para disciplina inexistente", () => {
  const grafo = new Grafo();
  assert.throws(
    () => grafo.obterVizinhos(999),
    /A disciplina selecionada não foi encontrada/
  );
});

test("exporta e restaura disciplinas, arestas e próximo identificador", () => {
  const grafo = new Grafo();
  const fundamentos = grafo.adicionarDisciplina({ nome: "Fundamentos" });
  const algoritmos = grafo.adicionarDisciplina({ nome: "Algoritmos" });
  const removida = grafo.adicionarDisciplina({ nome: "Removida" });
  grafo.adicionarPreRequisito(algoritmos.id, fundamentos.id);
  grafo.removerDisciplina(removida.id);

  const estadoSalvo = JSON.parse(JSON.stringify(grafo.exportarEstado()));
  const restaurado = Grafo.importarEstado(estadoSalvo);
  const nova = restaurado.adicionarDisciplina({ nome: "Nova disciplina" });

  assert.equal(restaurado.obterDisciplina(fundamentos.id).nome, "Fundamentos");
  assert.equal(restaurado.listarPreRequisitos(algoritmos.id)[0].id, fundamentos.id);
  assert.equal(nova.id, removida.id + 1);
});

test("rejeita estado persistido com arestas para vértices inexistentes", () => {
  assert.throws(
    () => Grafo.importarEstado({
      versao: 1,
      proximoId: 2,
      disciplinas: [{ id: 1, nome: "Fundamentos", codigo: "", periodo: null }],
      arestas: [[1, 999]]
    }),
    /A disciplina selecionada não foi encontrada/
  );
});
