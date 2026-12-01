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

  inicializar() {
    this.form.addEventListener("submit", (evento) => {
      evento.preventDefault();
      this.salvarDisciplina();
    });

    this.botaoCancelar.addEventListener("click", () => this.cancelarEdicao());
    this.lista.addEventListener("click", (evento) => this.tratarAcaoLista(evento));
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
