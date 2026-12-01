"use strict";

const DisciplinaUI = {
  form: document.getElementById("disciplina-form"),

  inicializar() {
    this.form.addEventListener("submit", (evento) => {
      evento.preventDefault();
      this.limparFormulario();
    });
  },

  limparFormulario() {
    this.form.reset();
    document.getElementById("disciplina-nome").focus();
  }
};
