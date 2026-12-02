"use strict";

function normalizarDisciplina(dados) {
  const nome = String(dados.nome ?? "").trim();
  const codigo = String(dados.codigo ?? "").trim();
  const periodoTexto = String(dados.periodo ?? "").trim();

  if (!nome) {
    throw new Error("Informe o nome da disciplina.");
  }

  let periodo = null;
  if (periodoTexto) {
    periodo = Number(periodoTexto);
    if (!Number.isInteger(periodo) || periodo < 1 || periodo > 20) {
      throw new Error("O período deve ser um número inteiro entre 1 e 20.");
    }
  }

  return { nome, codigo, periodo };
}

class Grafo {
  constructor() {
    this.disciplinas = new Map();
    this.adjacencias = new Map();
    this.proximoId = 1;
  }

  adicionarDisciplina(dados) {
    const disciplina = normalizarDisciplina(dados);
    this.validarCodigoUnico(disciplina.codigo);

    const novaDisciplina = { id: this.proximoId++, ...disciplina };
    this.disciplinas.set(novaDisciplina.id, novaDisciplina);
    this.adjacencias.set(novaDisciplina.id, new Set());
    return { ...novaDisciplina };
  }

  atualizarDisciplina(id, dados) {
    const existente = this.disciplinas.get(id);
    if (!existente) {
      throw new Error("A disciplina selecionada não foi encontrada.");
    }

    const disciplina = normalizarDisciplina(dados);
    this.validarCodigoUnico(disciplina.codigo, id);

    const atualizada = { id, ...disciplina };
    this.disciplinas.set(id, atualizada);
    return { ...atualizada };
  }

  removerDisciplina(id) {
    if (!this.disciplinas.has(id)) {
      throw new Error("A disciplina selecionada não foi encontrada.");
    }

    this.disciplinas.delete(id);
    this.adjacencias.delete(id);
    for (const vizinhos of this.adjacencias.values()) {
      vizinhos.delete(id);
    }
  }

  adicionarPreRequisito(idDisciplina, idPreRequisito) {
    this.validarExistenciaDisciplina(idDisciplina);
    this.validarExistenciaDisciplina(idPreRequisito);

    if (idDisciplina === idPreRequisito) {
      throw new Error("Uma disciplina não pode ser pré-requisito dela mesma.");
    }

    const dependentes = this.adjacencias.get(idPreRequisito);
    if (dependentes.has(idDisciplina)) {
      throw new Error("Esse pré-requisito já está cadastrado.");
    }

    dependentes.add(idDisciplina);
  }

  removerPreRequisito(idDisciplina, idPreRequisito) {
    this.validarExistenciaDisciplina(idDisciplina);
    this.validarExistenciaDisciplina(idPreRequisito);

    const removido = this.adjacencias.get(idPreRequisito).delete(idDisciplina);
    if (!removido) {
      throw new Error("Esse pré-requisito não está cadastrado.");
    }
  }

  listarPreRequisitos(idDisciplina) {
    this.validarExistenciaDisciplina(idDisciplina);

    const preRequisitos = [];
    for (const [idPreRequisito, dependentes] of this.adjacencias) {
      if (dependentes.has(idDisciplina)) {
        preRequisitos.push({ ...this.disciplinas.get(idPreRequisito) });
      }
    }
    return preRequisitos;
  }

  obterListaAdjacencia() {
    return new Map(
      Array.from(this.adjacencias, ([id, vizinhos]) => [id, Array.from(vizinhos)])
    );
  }

  obterVizinhos(id) {
    this.validarExistenciaDisciplina(id);
    return Array.from(this.adjacencias.get(id));
  }

  exportarEstado() {
    const arestas = [];
    for (const [idOrigem, dependentes] of this.adjacencias) {
      for (const idDestino of dependentes) {
        arestas.push([idOrigem, idDestino]);
      }
    }

    return {
      versao: 1,
      proximoId: this.proximoId,
      disciplinas: this.listarDisciplinas(),
      arestas
    };
  }

  static importarEstado(estado) {
    if (
      !estado
      || typeof estado !== "object"
      || estado.versao !== 1
      || !Array.isArray(estado.disciplinas)
      || !Array.isArray(estado.arestas)
    ) {
      throw new Error("Os dados salvos do grafo têm um formato inválido.");
    }

    const grafo = new Grafo();
    let maiorId = 0;
    for (const dados of estado.disciplinas) {
      if (
        !dados
        || typeof dados !== "object"
        || !Number.isSafeInteger(dados.id)
        || dados.id < 1
        || grafo.disciplinas.has(dados.id)
      ) {
        throw new Error("Os dados salvos contêm uma disciplina inválida.");
      }

      const disciplina = normalizarDisciplina(dados);
      grafo.validarCodigoUnico(disciplina.codigo);
      grafo.disciplinas.set(dados.id, { id: dados.id, ...disciplina });
      grafo.adjacencias.set(dados.id, new Set());
      maiorId = Math.max(maiorId, dados.id);
    }

    if (
      !Number.isSafeInteger(estado.proximoId)
      || estado.proximoId <= maiorId
    ) {
      throw new Error("Os dados salvos contêm um próximo identificador inválido.");
    }
    grafo.proximoId = estado.proximoId;

    for (const aresta of estado.arestas) {
      if (
        !Array.isArray(aresta)
        || aresta.length !== 2
        || !Number.isSafeInteger(aresta[0])
        || !Number.isSafeInteger(aresta[1])
      ) {
        throw new Error("Os dados salvos contêm uma aresta inválida.");
      }
      grafo.adicionarPreRequisito(aresta[1], aresta[0]);
    }

    return grafo;
  }

  obterDisciplina(id) {
    const disciplina = this.disciplinas.get(id);
    return disciplina ? { ...disciplina } : null;
  }

  listarDisciplinas() {
    return Array.from(this.disciplinas.values(), (disciplina) => ({
      ...disciplina
    }));
  }

  validarCodigoUnico(codigo, idIgnorado = null) {
    if (!codigo) {
      return;
    }

    const codigoNormalizado = codigo.toLocaleLowerCase("pt-BR");
    for (const disciplina of this.disciplinas.values()) {
      if (
        disciplina.id !== idIgnorado
        && disciplina.codigo.toLocaleLowerCase("pt-BR") === codigoNormalizado
      ) {
        throw new Error("Já existe uma disciplina com esse código.");
      }
    }
  }

  validarExistenciaDisciplina(id) {
    if (!this.disciplinas.has(id)) {
      throw new Error("A disciplina selecionada não foi encontrada.");
    }
  }
}
