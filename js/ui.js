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
  grafoContainer: document.getElementById("grafo-container"),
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
    this.atualizarOpcoesPreRequisitos();
    this.renderizarPreRequisitos();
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
    const tamanho = Math.max(620, disciplinas.length * 205);
    const centro = tamanho / 2;
    const raio = disciplinas.length === 1
      ? 0
      : centro - larguraNo / 2 - 36;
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
    const marcador = document.createElementNS(namespace, "marker");
    marcador.setAttribute("id", "seta-grafo");
    marcador.setAttribute("viewBox", "0 0 10 10");
    marcador.setAttribute("refX", "9");
    marcador.setAttribute("refY", "5");
    marcador.setAttribute("markerWidth", "8");
    marcador.setAttribute("markerHeight", "8");
    marcador.setAttribute("orient", "auto-start-reverse");
    const ponta = document.createElementNS(namespace, "path");
    ponta.setAttribute("d", "M 0 0 L 10 5 L 0 10 z");
    ponta.setAttribute("class", "grafo-seta");
    marcador.append(ponta);
    defs.append(marcador);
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
        const aresta = document.createElementNS(namespace, "line");
        aresta.setAttribute("x1", String(origem.x + diferencaX * fator));
        aresta.setAttribute("y1", String(origem.y + diferencaY * fator));
        aresta.setAttribute("x2", String(destino.x - diferencaX * fator));
        aresta.setAttribute("y2", String(destino.y - diferencaY * fator));
        aresta.setAttribute("class", "grafo-aresta");
        aresta.setAttribute("marker-end", "url(#seta-grafo)");
        svg.append(aresta);
      }
    }

    for (const disciplina of disciplinas) {
      const posicao = posicoes.get(disciplina.id);
      const no = document.createElementNS(namespace, "g");
      no.setAttribute("class", "grafo-no");
      no.setAttribute(
        "aria-label",
        `${disciplina.nome}${disciplina.codigo ? `, ${disciplina.codigo}` : ""}`
      );

      const retangulo = document.createElementNS(namespace, "rect");
      retangulo.setAttribute("x", String(posicao.x - larguraNo / 2));
      retangulo.setAttribute("y", String(posicao.y - alturaNo / 2));
      retangulo.setAttribute("width", String(larguraNo));
      retangulo.setAttribute("height", String(alturaNo));
      retangulo.setAttribute("rx", "14");
      no.append(retangulo);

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
