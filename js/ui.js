"use strict";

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

  inicializar() {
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
    this.renderizarDisciplinas();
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
    } catch (erro) {
      this.mostrarMensagem(erro.message, true);
    }
  },

  renderizarDisciplinas() {
    const disciplinas = this.grafo.listarDisciplinas();
    this.contador.textContent = String(disciplinas.length);
    this.lista.replaceChildren();
    this.atualizarOpcoesPreRequisitos();
    this.renderizarPreRequisitos();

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
