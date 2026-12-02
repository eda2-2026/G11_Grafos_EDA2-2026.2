# G11_Grafos_EDA2-2026.2

- **Conteúdo da Disciplina**: Grafos
- **Grupo**: G11 — Isaac Lucas e Breno Alexandre

## Sobre

Aplicação web para gerenciar disciplinas e seus pré-requisitos por meio de um grafo direcionado. O projeto permite cadastrar disciplinas, definir dependências entre elas e visualizar a estrutura curricular.

O trabalho integra uma interface desenvolvida com HTML, CSS e JavaScript puro a algoritmos de grafos estudados em Estruturas de Dados 2.

## Screenshot

![Print do site](assets/print.png)

## Site

Acesse [aqui](https://eda2-2026.github.io/G11_Grafos_EDA2-2026.2/).

## Vídeo

Assista à apresentação [aqui](https://youtu.be/).

## Funcionalidades

- Cadastro, edição e exclusão de disciplinas.
- Cadastro e remoção de pré-requisitos.
- Visualização gráfica do grafo direcionado.
- Busca em largura (BFS) para listar disciplinas alcançáveis.
- Busca em profundidade (DFS) para percorrer dependências.
- Ordenação topológica da sequência curricular.
- Identificação de componentes fortemente conexas e dependências circulares.
- Persistência dos dados no navegador com LocalStorage.

## Como executar

**Linguagem**: `JavaScript`<br>
**Framework**: `Nenhum (HTML5 puro)`<br>
**Dependências**: Nenhuma (Node.js 20+ apenas para os testes)

1. Abra o `index.html` no navegador ou sirva por HTTP:
   ```bash
   python -m http.server 8000
   ```
   e acesse `http://localhost:8000`.
2. Testes automatizados:
   ```bash
   npm test
   ```

## O grafo

As disciplinas são representadas pelos vértices do grafo. Existe uma aresta direcionada do pré-requisito para a disciplina que depende dele.

A estrutura interna é uma lista de adjacência: um `Map` associa o identificador de cada disciplina a um conjunto de disciplinas dependentes. Todos os vértices são mantidos, inclusive os que ainda não têm arestas. `obterListaAdjacencia()` fornece uma cópia da estrutura, e `obterVizinhos(id)` consulta os dependentes de um vértice sem expor as coleções internas. Essa representação permite percorrer o grafo e manter as relações ao cadastrar ou excluir disciplinas e pré-requisitos.

A interface desenha os vértices e as arestas em SVG nativo. O diagrama inclui disciplinas isoladas e atualiza junto com o cadastro de pré-requisitos; a direção das setas indica de qual disciplina depende cada vértice.

## Estrutura

```text
.
├── README.md
├── index.html
├── .gitignore
├── assets/
│   └── print.png
├── css/
│   └── style.css
├── js/
│   ├── main.js
│   ├── graph.js
│   ├── ui.js
│   └── algorithms.js
└── tests/
```

## Testes

```bash
npm test
```

Os testes são responsáveis por verificar os algoritmos de grafos e as operações sobre a estrutura de dados. Os casos automatizados serão mantidos no diretório `tests/`.

## Observações

- Os algoritmos do projeto serão implementados manualmente em JavaScript, sem uso de bibliotecas prontas para grafos ou travessias.
- Disciplinas e pré-requisitos são salvos no LocalStorage e restaurados automaticamente ao abrir a aplicação; os dados não são enviados a um servidor.
- O projeto não exige instalação de dependências para execução em ambiente web.