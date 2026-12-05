"use strict";

function criarDestaqueGrafo() {
  return {
    origemId: null,
    nos: new Set(),
    arestas: new Set(),
    nosCiclo: new Set(),
    arestasCiclo: new Set(),
    ordem: null
  };
}

const DisciplinaUI = {
  form: document.getElementById("disciplina-form"),
  grafo: new Grafo(),
  lista: document.getElementById("lista-disciplinas"),
  contador: document.getElementById("disciplinas-contagem"),
  tituloFormulario: document.getElementById("cadastro-titulo"),
  botaoSubmit: document.querySelector("#disciplina-form [type='submit']"),
  botaoCancelar: document.getElementById("cancelar-edicao"),
  mensagem: document.getElementById("mensagem-status"),
  formPreRequisitos: document.getElementById("pre-requisito-form"),
  seletorDisciplina: document.getElementById("pre-requisito-disciplina"),
  seletorPreRequisito: document.getElementById("pre-requisito-selecao"),
  botaoAdicionarPreRequisito: document.getElementById("adicionar-pre-requisito"),
  mensagemPreRequisito: document.getElementById("mensagem-pre-requisito"),
  listaPreRequisitos: document.getElementById("lista-prerequisitos"),
  grafoContainer: document.getElementById("grafo-container"),
  seletorAlgoritmo: document.getElementById("algoritmo-disciplina"),
  botaoBfs: document.getElementById("executar-bfs"),
  botaoDfs: document.getElementById("executar-dfs"),
  botaoTopologica: document.getElementById("executar-topologica"),
  botaoScc: document.getElementById("executar-scc"),
  statusAlgoritmo: document.getElementById("algoritmo-status"),
  resultadoAlgoritmos: document.getElementById("resultado-algoritmos"),
  listaImpacto: document.getElementById("lista-impacto"),
  destaqueGrafo: criarDestaqueGrafo(),
  chavePersistencia: "g11-grafos-eda2:estado",
  persistenciaAtiva: true,
  erroPersistencia: "",

  inicializar() {
    this.carregarPersistencia();
    this.form.addEventListener("submit", (evento) => {
      evento.preventDefault();
      this.salvarDisciplina();
    });

    this.botaoCancelar.addEventListener("click", () => this.cancelarEdicao());
    this.lista.addEventListener("click", (evento) => this.tratarAcaoLista(evento));
    this.formPreRequisitos.addEventListener("submit", (evento) => {
      evento.preventDefault();
      this.adicionarPreRequisito();
    });
    this.seletorDisciplina.addEventListener("change", () => {
      this.atualizarOpcoesPreRequisitos();
    });
    this.seletorPreRequisito.addEventListener("change", () => {
      this.atualizarEstadoBotaoPreRequisito();
    });
    this.listaPreRequisitos.addEventListener("click", (evento) => {
      this.tratarAcaoPreRequisito(evento);
    });
    this.seletorAlgoritmo.addEventListener("change", () => {
      this.atualizarBotoesAlgoritmo();
    });
    this.botaoBfs.addEventListener("click", () => this.executarBfs());
    this.botaoDfs.addEventListener("click", () => this.executarDfs());
    this.botaoTopologica.addEventListener("click", () => {
      this.executarOrdenacaoTopologica();
    });
    this.botaoScc.addEventListener("click", () => this.executarScc());
    this.renderizarDisciplinas();
  },

  carregarPersistencia() {
    try {
      const estadoSalvo = window.localStorage.getItem(this.chavePersistencia);
      if (estadoSalvo !== null) {
        this.grafo = Grafo.importarEstado(JSON.parse(estadoSalvo));
      }
    } catch (erro) {
      this.persistenciaAtiva = false;
      this.erroPersistencia = (
        `Não foi possível carregar os dados salvos; a persistência foi desativada: ${erro.message}`
      );
      this.mostrarMensagem(this.erroPersistencia, true);
    }
  },

  persistirEstado() {
    if (!this.persistenciaAtiva) {
      this.mostrarMensagem(this.erroPersistencia, true);
      return;
    }

    try {
      const estado = JSON.stringify(this.grafo.exportarEstado());
      window.localStorage.setItem(this.chavePersistencia, estado);
    } catch (erro) {
      this.persistenciaAtiva = false;
      this.erroPersistencia = (
        `Não foi possível salvar os dados; a persistência foi desativada: ${erro.message}`
      );
      this.mostrarMensagem(this.erroPersistencia, true);
    }
  },

  salvarDisciplina() {
    const dados = Object.fromEntries(new FormData(this.form));

    try {
      if (this.form.dataset.disciplinaId) {
        this.grafo.atualizarDisciplina(
          Number(this.form.dataset.disciplinaId),
          dados
        );
        this.mostrarMensagem("Disciplina atualizada com sucesso.");
      } else {
        this.grafo.adicionarDisciplina(dados);
        this.mostrarMensagem("Disciplina cadastrada com sucesso.");
      }

      this.cancelarEdicao(false);
      this.renderizarDisciplinas();
      this.persistirEstado();
    } catch (erro) {
      this.mostrarMensagem(erro.message, true);
    }
  },

  tratarAcaoLista(evento) {
    const botao = evento.target.closest("button[data-acao]");
    if (!botao) {
      return;
    }

    const id = Number(botao.dataset.id);
    if (botao.dataset.acao === "editar") {
      this.iniciarEdicao(id);
    } else if (botao.dataset.acao === "excluir") {
      this.excluirDisciplina(id);
    }
  },

  adicionarPreRequisito() {
    const idDisciplina = Number(this.seletorDisciplina.value);
    const idPreRequisito = Number(this.seletorPreRequisito.value);

    try {
      this.grafo.adicionarPreRequisito(idDisciplina, idPreRequisito);
      this.seletorPreRequisito.value = "";
      this.renderizarDisciplinas();
      this.mostrarMensagemPreRequisito("Pré-requisito cadastrado com sucesso.");
      this.persistirEstado();
    } catch (erro) {
      this.mostrarMensagemPreRequisito(erro.message, true);
    }
  },

  tratarAcaoPreRequisito(evento) {
    const botao = evento.target.closest("button[data-acao='remover-prerequisito']");
    if (!botao) {
      return;
    }

    try {
      this.grafo.removerPreRequisito(
        Number(botao.dataset.disciplinaId),
        Number(botao.dataset.prerequisitoId)
      );
      this.renderizarDisciplinas();
      this.mostrarMensagemPreRequisito("Pré-requisito removido com sucesso.");
      this.persistirEstado();
    } catch (erro) {
      this.mostrarMensagemPreRequisito(erro.message, true);
    }
  },

  atualizarOpcoesPreRequisitos() {
    const disciplinas = this.grafo.listarDisciplinas();
    const idDisciplinaSelecionada = this.seletorDisciplina.value;
    const idPreRequisitoSelecionado = this.seletorPreRequisito.value;

    this.preencherSeletor(
      this.seletorDisciplina,
      "Selecione a disciplina",
      disciplinas,
      idDisciplinaSelecionada
    );
    this.seletorDisciplina.disabled = disciplinas.length === 0;

    const idDisciplina = Number(this.seletorDisciplina.value);
    const disciplina = this.grafo.obterDisciplina(idDisciplina);
    const preRequisitosCadastrados = disciplina
      ? this.grafo.listarPreRequisitos(idDisciplina).map(({ id }) => id)
      : [];
    const opcoesPreRequisito = disciplinas.filter(({ id }) => (
      id !== idDisciplina && !preRequisitosCadastrados.includes(id)
    ));

    this.preencherSeletor(
      this.seletorPreRequisito,
      "Selecione o pré-requisito",
      opcoesPreRequisito,
      idPreRequisitoSelecionado
    );
    this.seletorPreRequisito.disabled = (
      !disciplina || opcoesPreRequisito.length === 0
    );
    this.atualizarEstadoBotaoPreRequisito();
  },

  preencherSeletor(seletor, textoInicial, disciplinas, idSelecionado) {
    const opcaoInicial = document.createElement("option");
    opcaoInicial.value = "";
    opcaoInicial.textContent = textoInicial;
    seletor.replaceChildren(opcaoInicial);

    for (const disciplina of disciplinas) {
      const opcao = document.createElement("option");
      opcao.value = String(disciplina.id);
      opcao.textContent = disciplina.codigo
        ? `${disciplina.nome} (${disciplina.codigo})`
        : disciplina.nome;
      seletor.append(opcao);
    }

    seletor.value = disciplinas.some(({ id }) => String(id) === idSelecionado)
      ? idSelecionado
      : "";
  },

  atualizarEstadoBotaoPreRequisito() {
    this.botaoAdicionarPreRequisito.disabled = (
      !this.seletorDisciplina.value
      || !this.seletorPreRequisito.value
    );
  },

  renderizarPreRequisitos() {
    const disciplinas = this.grafo.listarDisciplinas();
    this.listaPreRequisitos.replaceChildren();

    if (disciplinas.length === 0) {
      const vazio = document.createElement("p");
      vazio.className = "empty-state";
      vazio.textContent = "Cadastre disciplinas para gerenciar pré-requisitos.";
      this.listaPreRequisitos.append(vazio);
      return;
    }

    for (const disciplina of disciplinas) {
      const grupo = document.createElement("section");
      grupo.className = "prerequisito-grupo";

      const titulo = document.createElement("h3");
      titulo.className = "disciplina-nome";
      titulo.textContent = disciplina.nome;
      grupo.append(titulo);

      const preRequisitos = this.grafo.listarPreRequisitos(disciplina.id);
      if (preRequisitos.length === 0) {
        const vazio = document.createElement("p");
        vazio.className = "disciplina-detalhes";
        vazio.textContent = "Nenhum pré-requisito cadastrado.";
        grupo.append(vazio);
      } else {
        const lista = document.createElement("ul");
        lista.className = "prerequisito-itens";

        for (const preRequisito of preRequisitos) {
          const item = document.createElement("li");
          item.className = "prerequisito-item";

          const nome = document.createElement("span");
          nome.textContent = preRequisito.codigo
            ? `${preRequisito.nome} (${preRequisito.codigo})`
            : preRequisito.nome;

          const botao = document.createElement("button");
          botao.type = "button";
          botao.className = "button button-small button-excluir";
          botao.dataset.acao = "remover-prerequisito";
          botao.dataset.disciplinaId = String(disciplina.id);
          botao.dataset.prerequisitoId = String(preRequisito.id);
          botao.textContent = "Remover";
          item.append(nome, botao);
          lista.append(item);
        }

        grupo.append(lista);
      }

      this.listaPreRequisitos.append(grupo);
    }
  },

  mostrarMensagemPreRequisito(texto, erro = false) {
    this.mensagemPreRequisito.textContent = texto;
    this.mensagemPreRequisito.classList.toggle("status-erro", erro);
  },

  iniciarEdicao(id) {
    const disciplina = this.grafo.obterDisciplina(id);
    if (!disciplina) {
      this.mostrarMensagem("A disciplina selecionada não foi encontrada.", true);
      return;
    }

    this.form.elements.nome.value = disciplina.nome;
    this.form.elements.codigo.value = disciplina.codigo;
    this.form.elements.periodo.value = disciplina.periodo ?? "";
    this.form.dataset.disciplinaId = String(id);
    this.tituloFormulario.textContent = "Editar disciplina";
    this.botaoSubmit.textContent = "Salvar alterações";
    this.botaoCancelar.hidden = false;
    this.mensagem.textContent = "";
    this.form.elements.nome.focus();
  },

  excluirDisciplina(id) {
    const disciplina = this.grafo.obterDisciplina(id);
    if (!disciplina) {
      this.mostrarMensagem("A disciplina selecionada não foi encontrada.", true);
      return;
    }

    if (!window.confirm(`Excluir a disciplina "${disciplina.nome}"?`)) {
      return;
    }

    try {
      this.grafo.removerDisciplina(id);
      if (this.form.dataset.disciplinaId === String(id)) {
        this.cancelarEdicao(false);
      }
      this.renderizarDisciplinas();
      this.mostrarMensagem("Disciplina excluída com sucesso.");
      this.persistirEstado();
    } catch (erro) {
      this.mostrarMensagem(erro.message, true);
    }
  },

  renderizarDisciplinas() {
    const disciplinas = this.grafo.listarDisciplinas();
    this.contador.textContent = String(disciplinas.length);
    this.lista.replaceChildren();
    this.limparDestaque();
    this.limparResultadoAlgoritmos();
    this.atualizarOpcoesPreRequisitos();
    this.atualizarOpcoesAlgoritmo();
    this.renderizarPreRequisitos();
    this.renderizarImpacto();
    this.renderizarGrafo();

    if (disciplinas.length === 0) {
      const vazio = document.createElement("p");
      vazio.className = "empty-state";
      vazio.textContent = "Nenhuma disciplina cadastrada.";
      this.lista.append(vazio);
      return;
    }

    for (const disciplina of disciplinas) {
      this.lista.append(this.criarItemDisciplina(disciplina));
    }
  },

  limparDestaque() {
    this.destaqueGrafo = criarDestaqueGrafo();
  },

  chaveAresta(idOrigem, idDestino) {
    return `${idOrigem}->${idDestino}`;
  },

  criarElemento(tag, classe = "", texto = "") {
    const elemento = document.createElement(tag);
    if (classe) {
      elemento.className = classe;
    }
    if (texto) {
      elemento.textContent = texto;
    }
    return elemento;
  },

  rotuloDisciplina(id) {
    const disciplina = this.grafo.obterDisciplina(id);
    if (!disciplina) {
      return `Disciplina ${id}`;
    }
    return disciplina.codigo
      ? `${disciplina.nome} (${disciplina.codigo})`
      : disciplina.nome;
  },

  definirStatusAlgoritmo(texto, tipo = "") {
    this.statusAlgoritmo.textContent = texto;
    this.statusAlgoritmo.className = "badge";
    if (tipo === "sucesso") {
      this.statusAlgoritmo.classList.add("badge-sucesso");
    } else if (tipo === "erro") {
      this.statusAlgoritmo.classList.add("badge-erro");
    }
  },

  limparResultadoAlgoritmos() {
    const texto = this.grafo.listarDisciplinas().length > 0
      ? "Execute um algoritmo para visualizar o resultado e destacá-lo no grafo."
      : "Cadastre disciplinas e pré-requisitos para executar os algoritmos.";
    this.resultadoAlgoritmos.replaceChildren(
      this.criarElemento("p", "empty-state", texto)
    );
    this.definirStatusAlgoritmo("Aguardando");
  },

  atualizarOpcoesAlgoritmo() {
    const disciplinas = this.grafo.listarDisciplinas();
    const selecionado = this.seletorAlgoritmo.value;
    const textoInicial = disciplinas.length > 0
      ? "Selecione a disciplina"
      : "Cadastre disciplinas primeiro";

    this.preencherSeletor(
      this.seletorAlgoritmo,
      textoInicial,
      disciplinas,
      selecionado
    );
    this.seletorAlgoritmo.disabled = disciplinas.length === 0;
    this.botaoTopologica.disabled = disciplinas.length === 0;
    this.botaoScc.disabled = disciplinas.length === 0;
    this.atualizarBotoesAlgoritmo();
  },

  atualizarBotoesAlgoritmo() {
    const temOrigem = Boolean(this.seletorAlgoritmo.value);
    this.botaoBfs.disabled = !temOrigem;
    this.botaoDfs.disabled = !temOrigem;
  },

  obterOrigemAlgoritmo() {
    const id = Number(this.seletorAlgoritmo.value);
    if (!Number.isSafeInteger(id) || id < 1) {
      this.mostrarErroAlgoritmo(
        "Selecione uma disciplina de origem para executar este algoritmo."
      );
      return null;
    }
    return id;
  },

  mostrarErroAlgoritmo(mensagem) {
    this.definirStatusAlgoritmo("Erro", "erro");
    this.resultadoAlgoritmos.replaceChildren(
      this.criarElemento("p", "alerta alerta-erro", mensagem)
    );
  },

  executarBfs() {
    const origem = this.obterOrigemAlgoritmo();
    if (origem === null) {
      return;
    }

    try {
      const resultado = Algoritmos.buscaEmLargura(this.grafo, origem);
      const destaque = criarDestaqueGrafo();
      destaque.origemId = origem;
      destaque.nos = new Set(resultado.ordem);
      destaque.arestas = new Set(
        resultado.arestasArvore.map(([de, para]) => this.chaveAresta(de, para))
      );

      this.destaqueGrafo = destaque;
      this.renderizarGrafo();
      this.renderizarResultadoBfs(resultado);

      const total = resultado.ordem.length - 1;
      const texto = total === 0
        ? "BFS · sem dependentes"
        : total === 1
          ? "BFS · 1 alcançável"
          : `BFS · ${total} alcançáveis`;
      this.definirStatusAlgoritmo(texto, "sucesso");
    } catch (erro) {
      this.mostrarErroAlgoritmo(erro.message);
    }
  },

  executarDfs() {
    const origem = this.obterOrigemAlgoritmo();
    if (origem === null) {
      return;
    }

    try {
      const resultado = Algoritmos.buscaEmProfundidade(this.grafo, origem);
      const destaque = criarDestaqueGrafo();
      destaque.origemId = origem;
      destaque.nos = new Set(resultado.ordem);
      destaque.arestas = new Set(
        resultado.arestasArvore.map(([de, para]) => (
          resultado.direcao === "prerequisitos"
            ? this.chaveAresta(para, de)
            : this.chaveAresta(de, para)
        ))
      );

      this.destaqueGrafo = destaque;
      this.renderizarGrafo();
      this.renderizarResultadoDfs(resultado);

      const total = resultado.ordem.length - 1;
      const texto = total === 0
        ? "DFS · sem pré-requisitos"
        : total === 1
          ? "DFS · 1 pré-requisito"
          : `DFS · ${total} pré-requisitos`;
      this.definirStatusAlgoritmo(texto, "sucesso");
    } catch (erro) {
      this.mostrarErroAlgoritmo(erro.message);
    }
  },

  executarOrdenacaoTopologica() {
    if (this.grafo.listarDisciplinas().length === 0) {
      this.mostrarErroAlgoritmo(
        "Cadastre disciplinas antes de executar a ordenação topológica."
      );
      return;
    }

    try {
      const resultado = Algoritmos.ordenacaoTopologica(this.grafo);

      if (resultado.possivel) {
        const destaque = criarDestaqueGrafo();
        destaque.ordem = new Map(
          resultado.ordem.map((id, indice) => [id, indice + 1])
        );
        this.destaqueGrafo = destaque;
        this.renderizarResultadoTopologico(resultado);
        this.definirStatusAlgoritmo(
          `Topológica · ${resultado.ordem.length} disciplinas`,
          "sucesso"
        );
      } else {
        const scc = Algoritmos.componentesFortementeConexas(this.grafo);
        this.destaqueGrafo = this.criarDestaqueCiclos(scc.ciclos);
        this.renderizarResultadoTopologico(resultado, scc);
        this.definirStatusAlgoritmo("Ciclo detectado", "erro");
      }

      this.renderizarGrafo();
    } catch (erro) {
      this.mostrarErroAlgoritmo(erro.message);
    }
  },

  executarScc() {
    if (this.grafo.listarDisciplinas().length === 0) {
      this.mostrarErroAlgoritmo(
        "Cadastre disciplinas antes de detectar dependências circulares."
      );
      return;
    }

    try {
      const resultado = Algoritmos.componentesFortementeConexas(this.grafo);
      const total = resultado.ciclos.length;

      if (total > 0) {
        this.destaqueGrafo = this.criarDestaqueCiclos(resultado.ciclos);
        this.definirStatusAlgoritmo(
          total === 1 ? "SCC · 1 ciclo" : `SCC · ${total} ciclos`,
          "erro"
        );
      } else {
        this.limparDestaque();
        this.definirStatusAlgoritmo("SCC · sem ciclos", "sucesso");
      }

      this.renderizarGrafo();
      this.renderizarResultadoScc(resultado);
    } catch (erro) {
      this.mostrarErroAlgoritmo(erro.message);
    }
  },

  criarDestaqueCiclos(ciclos) {
    const destaque = criarDestaqueGrafo();
    const componentePorId = new Map();

    ciclos.forEach((ids, indice) => {
      for (const id of ids) {
        componentePorId.set(id, indice);
        destaque.nosCiclo.add(id);
      }
    });

    const listaAdjacencia = this.grafo.obterListaAdjacencia();
    for (const [idOrigem, dependentes] of listaAdjacencia) {
      const componenteOrigem = componentePorId.get(idOrigem);
      if (componenteOrigem === undefined) {
        continue;
      }

      for (const idDestino of dependentes) {
        if (componentePorId.get(idDestino) === componenteOrigem) {
          destaque.arestasCiclo.add(this.chaveAresta(idOrigem, idDestino));
        }
      }
    }

    return destaque;
  },

  renderizarResultadoBfs(resultado) {
    const disciplina = this.grafo.obterDisciplina(resultado.origem);
    const total = resultado.ordem.length - 1;
    const fragmento = document.createDocumentFragment();

    fragmento.append(
      this.criarElemento(
        "h3",
        "resultado-titulo",
        `BFS a partir de ${disciplina ? disciplina.nome : resultado.origem}`
      )
    );

    if (total === 0) {
      fragmento.append(
        this.criarElemento(
          "p",
          "alerta alerta-info",
          "Nenhuma disciplina depende direta ou indiretamente desta disciplina."
        )
      );
    } else {
      fragmento.append(
        this.criarElemento(
          "p",
          "resultado-descricao",
          total === 1
            ? "1 disciplina é alcançável a partir desta origem, seguindo as setas de dependência."
            : `${total} disciplinas são alcançáveis a partir desta origem, seguindo as setas de dependência.`
        )
      );

      for (let nivel = 1; nivel < resultado.niveis.length; nivel += 1) {
        const grupo = this.criarElemento("div", "resultado-grupo");
        grupo.append(
          this.criarElemento(
            "span",
            "resultado-rotulo",
            nivel === 1
              ? "Nível 1 · dependência direta"
              : `Nível ${nivel} · dependência indireta`
          )
        );

        const lista = this.criarElemento("ul", "chips");
        for (const id of resultado.niveis[nivel]) {
          lista.append(
            this.criarElemento("li", "chip", this.rotuloDisciplina(id))
          );
        }

        grupo.append(lista);
        fragmento.append(grupo);
      }
    }

    this.resultadoAlgoritmos.replaceChildren(fragmento);
  },

  renderizarResultadoDfs(resultado) {
    const disciplina = this.grafo.obterDisciplina(resultado.origem);
    const total = resultado.ordem.length - 1;
    const fragmento = document.createDocumentFragment();

    fragmento.append(
      this.criarElemento(
        "h3",
        "resultado-titulo",
        `DFS a partir de ${disciplina ? disciplina.nome : resultado.origem}`
      )
    );

    if (total === 0) {
      fragmento.append(
        this.criarElemento(
          "p",
          "alerta alerta-info",
          "Esta disciplina não possui pré-requisitos cadastrados, diretos ou indiretos."
        )
      );
    } else {
      fragmento.append(
        this.criarElemento(
          "p",
          "resultado-descricao",
          total === 1
            ? "1 pré-requisito foi alcançado, na ordem em que a busca em profundidade o visitou."
            : `${total} pré-requisitos foram alcançados, na ordem em que a busca em profundidade os visitou.`
        )
      );

      const lista = this.criarElemento("ol", "resultado-sequencia");
      for (let indice = 1; indice < resultado.ordem.length; indice += 1) {
        const id = resultado.ordem[indice];
        const pai = resultado.pais.get(id);
        const item = this.criarElemento("li", "resultado-item");
        const conteudo = this.criarElemento("div", "resultado-conteudo");

        conteudo.append(
          this.criarElemento("span", "resultado-nome", this.rotuloDisciplina(id))
        );

        if (pai !== null && pai !== undefined) {
          conteudo.append(
            this.criarElemento(
              "span",
              "resultado-meta",
              resultado.direcao === "prerequisitos"
                ? `Pré-requisito de ${this.rotuloDisciplina(pai)}`
                : `Dependente de ${this.rotuloDisciplina(pai)}`
            )
          );
        }

        item.append(
          this.criarElemento("span", "resultado-posicao", String(indice)),
          conteudo
        );
        lista.append(item);
      }

      fragmento.append(lista);
    }

    this.resultadoAlgoritmos.replaceChildren(fragmento);
  },

  renderizarResultadoTopologico(resultado, scc = null) {
    const fragmento = document.createDocumentFragment();

    if (resultado.possivel) {
      fragmento.append(
        this.criarElemento("h3", "resultado-titulo", "Ordenação topológica")
      );
      fragmento.append(
        this.criarElemento(
          "p",
          "resultado-descricao",
          `Sequência válida para cursar as ${resultado.ordem.length} disciplinas: cada pré-requisito aparece antes das disciplinas que dependem dele.`
        )
      );

      const lista = this.criarElemento("ol", "resultado-sequencia");
      resultado.ordem.forEach((id, indice) => {
        const item = this.criarElemento("li", "resultado-item");
        const conteudo = this.criarElemento("div", "resultado-conteudo");
        const disciplina = this.grafo.obterDisciplina(id);

        conteudo.append(
          this.criarElemento("span", "resultado-nome", this.rotuloDisciplina(id))
        );
        if (disciplina && disciplina.periodo) {
          conteudo.append(
            this.criarElemento(
              "span",
              "resultado-meta",
              `Período sugerido no cadastro: ${disciplina.periodo}º`
            )
          );
        }

        item.append(
          this.criarElemento("span", "resultado-posicao", String(indice + 1)),
          conteudo
        );
        lista.append(item);
      });

      fragmento.append(lista);
    } else {
      const ciclos = scc ? scc.ciclos : [];
      fragmento.append(
        this.criarElemento(
          "h3",
          "resultado-titulo",
          "Não foi possível gerar uma sequência válida"
        )
      );
      fragmento.append(
        this.criarElemento(
          "p",
          "resultado-descricao",
          "A ordenação topológica só existe em grafos acíclicos. Remova uma das dependências dos ciclos abaixo para liberar a sequência curricular; disciplinas que dependem deles também ficam bloqueadas."
        )
      );

      if (ciclos.length > 0) {
        ciclos.forEach((ids, indice) => {
          const alerta = this.criarElemento("div", "alerta alerta-erro");
          alerta.append(
            this.criarElemento("strong", "alerta-titulo", `Ciclo ${indice + 1}`)
          );
          const lista = this.criarElemento("ul", "chips");
          for (const id of ids) {
            lista.append(
              this.criarElemento("li", "chip chip-ciclo", this.rotuloDisciplina(id))
            );
          }
          alerta.append(lista);
          fragmento.append(alerta);
        });
      } else if (resultado.restantes.length > 0) {
        const lista = this.criarElemento("ul", "chips");
        for (const id of resultado.restantes) {
          lista.append(
            this.criarElemento("li", "chip chip-ciclo", this.rotuloDisciplina(id))
          );
        }
        fragmento.append(lista);
      }
    }

    this.resultadoAlgoritmos.replaceChildren(fragmento);
  },

  renderizarResultadoScc(resultado) {
    const totalCiclos = resultado.ciclos.length;
    const fragmento = document.createDocumentFragment();

    fragmento.append(
      this.criarElemento(
        "h3",
        "resultado-titulo",
        totalCiclos === 0
          ? "Nenhum ciclo de pré-requisitos"
          : totalCiclos === 1
            ? "1 ciclo de pré-requisitos encontrado"
            : `${totalCiclos} ciclos de pré-requisitos encontrados`
      )
    );

    if (totalCiclos === 0) {
      fragmento.append(
        this.criarElemento(
          "p",
          "alerta alerta-info",
          `A grade atual é acíclica. As ${resultado.componentes.length} componentes fortemente conexas têm apenas uma disciplina cada, então a ordenação topológica é possível.`
        )
      );
    } else {
      fragmento.append(
        this.criarElemento(
          "p",
          "resultado-descricao",
          "Disciplinas que dependem umas das outras formam componentes fortemente conexas com ciclo. Remova uma das dependências para eliminar cada dependência circular."
        )
      );

      resultado.ciclos.forEach((ids, indice) => {
        const alerta = this.criarElemento("div", "alerta alerta-erro");
        alerta.append(
          this.criarElemento("strong", "alerta-titulo", `Componente ${indice + 1}`)
        );
        const lista = this.criarElemento("ul", "chips");
        for (const id of ids) {
          lista.append(
            this.criarElemento("li", "chip chip-ciclo", this.rotuloDisciplina(id))
          );
        }
        alerta.append(lista);
        fragmento.append(alerta);
      });
    }

    this.resultadoAlgoritmos.replaceChildren(fragmento);
  },

  renderizarImpacto() {
    this.listaImpacto.replaceChildren();
    const itens = Algoritmos
      .identificarPreRequisitosImpacto(this.grafo)
      .filter((item) => item.diretos >= 2);

    if (itens.length === 0) {
      this.listaImpacto.append(
        this.criarElemento(
          "p",
          "empty-state",
          "Nenhuma disciplina é pré-requisito direto de duas ou mais outras."
        )
      );
      return;
    }

    const lista = this.criarElemento("ul", "impacto-itens");
    for (const item of itens) {
      const elemento = this.criarElemento("li", "impacto-item");
      const informacoes = this.criarElemento("div", "impacto-info");

      informacoes.append(
        this.criarElemento("span", "impacto-nome", this.rotuloDisciplina(item.id)),
        this.criarElemento(
          "span",
          "impacto-meta",
          `${item.diretos} dependentes diretos · ${item.alcancaveis} alcançáveis no total`
        )
      );

      elemento.append(
        informacoes,
        this.criarElemento("span", "impacto-contagem", String(item.diretos))
      );
      lista.append(elemento);
    }

    this.listaImpacto.append(lista);
  },

  renderizarGrafo() {
    const disciplinas = this.grafo.listarDisciplinas();
    this.grafoContainer.replaceChildren();

    if (disciplinas.length === 0) {
      const vazio = document.createElement("p");
      vazio.className = "grafo-vazio";
      vazio.textContent = "Cadastre disciplinas para visualizar o grafo.";
      this.grafoContainer.append(vazio);
      return;
    }

    const namespace = "http://www.w3.org/2000/svg";
    const larguraNo = 184;
    const alturaNo = 92;
    const raio = disciplinas.length === 1
      ? 0
      : Math.max(280, (disciplinas.length * 260) / (2 * Math.PI));
    const tamanho = Math.max(620, Math.ceil(raio * 2 + larguraNo + 64));
    const centro = tamanho / 2;
    const posicoes = new Map();

    disciplinas.forEach((disciplina, indice) => {
      const angulo = -Math.PI / 2 + (indice * 2 * Math.PI) / disciplinas.length;
      posicoes.set(disciplina.id, {
        x: centro + raio * Math.cos(angulo),
        y: centro + raio * Math.sin(angulo)
      });
    });

    const svg = document.createElementNS(namespace, "svg");
    svg.setAttribute("viewBox", `0 0 ${tamanho} ${tamanho}`);
    svg.setAttribute("width", String(tamanho));
    svg.setAttribute("height", String(tamanho));
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-labelledby", "grafo-svg-titulo grafo-svg-descricao");

    const titulo = document.createElementNS(namespace, "title");
    titulo.setAttribute("id", "grafo-svg-titulo");
    titulo.textContent = "Grafo de dependências entre disciplinas";

    const descricao = document.createElementNS(namespace, "desc");
    descricao.setAttribute("id", "grafo-svg-descricao");
    descricao.textContent = (
      "As setas partem de cada pré-requisito e apontam para as disciplinas dependentes."
    );
    svg.append(titulo, descricao);

    const defs = document.createElementNS(namespace, "defs");
    const marcadores = [
      ["seta-grafo", "grafo-seta"],
      ["seta-destaque", "grafo-seta-destaque"],
      ["seta-ciclo", "grafo-seta-ciclo"]
    ];

    for (const [id, classe] of marcadores) {
      const marcador = document.createElementNS(namespace, "marker");
      marcador.setAttribute("id", id);
      marcador.setAttribute("viewBox", "0 0 10 10");
      marcador.setAttribute("refX", "9");
      marcador.setAttribute("refY", "5");
      marcador.setAttribute("markerWidth", "8");
      marcador.setAttribute("markerHeight", "8");
      marcador.setAttribute("orient", "auto-start-reverse");
      const ponta = document.createElementNS(namespace, "path");
      ponta.setAttribute("d", "M 0 0 L 10 5 L 0 10 z");
      ponta.setAttribute("class", classe);
      marcador.append(ponta);
      defs.append(marcador);
    }
    svg.append(defs);

    const listaAdjacencia = this.grafo.obterListaAdjacencia();
    for (const [idOrigem, dependentes] of listaAdjacencia) {
      for (const idDestino of dependentes) {
        const origem = posicoes.get(idOrigem);
        const destino = posicoes.get(idDestino);
        const diferencaX = destino.x - origem.x;
        const diferencaY = destino.y - origem.y;
        const fator = 1 / Math.max(
          Math.abs(diferencaX) / (larguraNo / 2),
          Math.abs(diferencaY) / (alturaNo / 2)
        );
        const chave = this.chaveAresta(idOrigem, idDestino);
        const destacada = this.destaqueGrafo.arestas.has(chave);
        const ciclo = this.destaqueGrafo.arestasCiclo.has(chave);
        const classes = ["grafo-aresta"];

        if (destacada) {
          classes.push("grafo-aresta-destaque");
        }
        if (ciclo) {
          classes.push("grafo-aresta-ciclo");
        }

        const aresta = document.createElementNS(namespace, "line");
        aresta.setAttribute("x1", String(origem.x + diferencaX * fator));
        aresta.setAttribute("y1", String(origem.y + diferencaY * fator));
        aresta.setAttribute("x2", String(destino.x - diferencaX * fator));
        aresta.setAttribute("y2", String(destino.y - diferencaY * fator));
        aresta.setAttribute("class", classes.join(" "));
        aresta.setAttribute(
          "marker-end",
          ciclo
            ? "url(#seta-ciclo)"
            : destacada
              ? "url(#seta-destaque)"
              : "url(#seta-grafo)"
        );
        svg.append(aresta);
      }
    }

    for (const disciplina of disciplinas) {
      const posicao = posicoes.get(disciplina.id);
      const no = document.createElementNS(namespace, "g");
      const classesNo = ["grafo-no"];
      const posicaoTopologica = this.destaqueGrafo.ordem
        ? this.destaqueGrafo.ordem.get(disciplina.id)
        : null;

      if (this.destaqueGrafo.nosCiclo.has(disciplina.id)) {
        classesNo.push("grafo-no-ciclo");
      } else if (this.destaqueGrafo.origemId === disciplina.id) {
        classesNo.push("grafo-no-origem");
      } else if (this.destaqueGrafo.nos.has(disciplina.id)) {
        classesNo.push("grafo-no-destaque");
      }

      no.setAttribute("class", classesNo.join(" "));
      no.setAttribute(
        "aria-label",
        [
          disciplina.nome,
          disciplina.codigo,
          posicaoTopologica ? `${posicaoTopologica}º na ordem topológica` : ""
        ].filter(Boolean).join(", ")
      );

      const retangulo = document.createElementNS(namespace, "rect");
      retangulo.setAttribute("x", String(posicao.x - larguraNo / 2));
      retangulo.setAttribute("y", String(posicao.y - alturaNo / 2));
      retangulo.setAttribute("width", String(larguraNo));
      retangulo.setAttribute("height", String(alturaNo));
      retangulo.setAttribute("rx", "14");
      no.append(retangulo);

      if (posicaoTopologica) {
        const fundoOrdem = document.createElementNS(namespace, "circle");
        fundoOrdem.setAttribute("cx", String(posicao.x - larguraNo / 2 + 18));
        fundoOrdem.setAttribute("cy", String(posicao.y - alturaNo / 2 + 18));
        fundoOrdem.setAttribute("r", "12");
        fundoOrdem.setAttribute("class", "grafo-ordem-fundo");

        const textoOrdem = document.createElementNS(namespace, "text");
        textoOrdem.setAttribute("x", String(posicao.x - larguraNo / 2 + 18));
        textoOrdem.setAttribute("y", String(posicao.y - alturaNo / 2 + 22));
        textoOrdem.setAttribute("text-anchor", "middle");
        textoOrdem.setAttribute("class", "grafo-ordem-texto");
        textoOrdem.textContent = String(posicaoTopologica);
        no.append(fundoOrdem, textoOrdem);
      }

      const rotulo = document.createElementNS(namespace, "text");
      rotulo.setAttribute("x", String(posicao.x));
      rotulo.setAttribute("text-anchor", "middle");
      rotulo.setAttribute("class", "grafo-rotulo");

      const linhas = this.quebrarRotulo(disciplina.nome);
      const yInicial = linhas.length === 1 ? posicao.y - 5 : posicao.y - 14;
      linhas.forEach((linha, indice) => {
        const tspan = document.createElementNS(namespace, "tspan");
        tspan.setAttribute("x", String(posicao.x));
        tspan.setAttribute("y", String(yInicial + indice * 18));
        tspan.textContent = linha;
        if (linha.length > 20) {
          tspan.setAttribute("textLength", "156");
          tspan.setAttribute("lengthAdjust", "spacingAndGlyphs");
        }
        rotulo.append(tspan);
      });

      const detalhe = document.createElementNS(namespace, "tspan");
      detalhe.setAttribute("x", String(posicao.x));
      detalhe.setAttribute("y", String(posicao.y + 29));
      detalhe.setAttribute("class", "grafo-detalhe");
      detalhe.textContent = [
        disciplina.codigo,
        disciplina.periodo ? `${disciplina.periodo}º período` : ""
      ].filter(Boolean).join(" · ") || "Disciplina";
      rotulo.append(detalhe);
      no.append(rotulo);
      svg.append(no);
    }

    this.grafoContainer.append(svg);
  },

  quebrarRotulo(texto) {
    const palavras = texto.split(/\s+/);
    const linhas = [""];

    for (const palavra of palavras) {
      const indiceAtual = linhas.length - 1;
      const linhaAtual = linhas[indiceAtual];
      if (!linhaAtual || `${linhaAtual} ${palavra}`.length <= 20) {
        linhas[indiceAtual] = linhaAtual ? `${linhaAtual} ${palavra}` : palavra;
      } else if (linhas.length < 2) {
        linhas.push(palavra);
      } else {
        linhas[1] = `${`${linhaAtual} ${palavra}`.slice(0, 19)}…`;
        break;
      }
    }

    return linhas;
  },

  criarItemDisciplina(disciplina) {
    const item = document.createElement("article");
    item.className = "disciplina-card";

    const informacoes = document.createElement("div");
    const nome = document.createElement("h3");
    nome.className = "disciplina-nome";
    nome.textContent = disciplina.nome;

    const detalhes = document.createElement("p");
    detalhes.className = "disciplina-detalhes";
    const codigo = disciplina.codigo || "Sem código";
    const periodo = disciplina.periodo
      ? `${disciplina.periodo}º período`
      : "Período não informado";
    detalhes.textContent = `${codigo} · ${periodo}`;
    informacoes.append(nome, detalhes);

    const acoes = document.createElement("div");
    acoes.className = "disciplina-acoes";
    acoes.append(
      this.criarBotaoAcao("editar", disciplina.id, "Editar"),
      this.criarBotaoAcao("excluir", disciplina.id, "Excluir")
    );

    item.append(informacoes, acoes);
    return item;
  },

  criarBotaoAcao(acao, id, rotulo) {
    const botao = document.createElement("button");
    botao.type = "button";
    botao.className = `button button-small button-${acao}`;
    botao.dataset.acao = acao;
    botao.dataset.id = String(id);
    botao.textContent = rotulo;
    return botao;
  },

  cancelarEdicao(limparMensagem = true) {
    this.form.reset();
    delete this.form.dataset.disciplinaId;
    this.tituloFormulario.textContent = "Cadastrar disciplina";
    this.botaoSubmit.textContent = "Cadastrar disciplina";
    this.botaoCancelar.hidden = true;
    if (limparMensagem) {
      this.mensagem.textContent = "";
    }
    document.getElementById("disciplina-nome").focus();
  },

  mostrarMensagem(texto, erro = false) {
    this.mensagem.textContent = texto;
    this.mensagem.classList.toggle("status-erro", erro);
  }
};
