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

Assista à apresentação [aqui](https://youtu.be/OwPOyTMp3Ik).

## Funcionalidades

- Cadastro, edição e exclusão de disciplinas.
- Cadastro e remoção de pré-requisitos.
- Visualização gráfica do grafo direcionado.
- Busca em largura (BFS) para listar disciplinas alcançáveis por nível.
- Busca em profundidade (DFS) para percorrer a cadeia de pré-requisitos.
- Ordenação topológica da sequência curricular, com numeração no grafo.
- Identificação de componentes fortemente conexas e dependências circulares.
- Ranking de disciplinas que são pré-requisitos de várias outras.
- Destaque visual dos vértices e arestas envolvidos em cada algoritmo.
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

## Algoritmos

Todos os algoritmos estão implementados manualmente em `js/algorithms.js`, sem bibliotecas de grafos. O painel de algoritmos executa cada um e destaca o resultado no grafo.

| Algoritmo | Implementação | O que faz na aplicação |
|---|---|---|
| BFS | Fila e conjunto de visitados | Encontra as disciplinas dependentes da origem e as agrupa por nível de distância. |
| DFS | Pilha explícita, com tempos de entrada e saída | Percorre os pré-requisitos da disciplina escolhida, seguindo as arestas no sentido inverso (dependente para pré-requisito). |
| Ordenação topológica | Algoritmo de Kahn com grau de entrada | Gera uma sequência em que todo pré-requisito aparece antes das disciplinas que dependem dele. Se houver ciclo, informa que a ordenação não é possível. |
| Componentes fortemente conexas | Algoritmo de Kosaraju, com grafo transposto | Detecta grupos de disciplinas que dependem umas das outras, caracterizando dependências circulares. |
| Impacto dos pré-requisitos | Contagem de dependentes diretos e BFS a partir de cada vértice | Lista as disciplinas que são pré-requisito direto de duas ou mais outras, mostrando também o total de disciplinas alcançáveis. |

A DFS percorre os pré-requisitos no sentido contrário ao das setas do grafo. Por isso, a partir de "Estrutura de Dados 2", ela visita "Estrutura de Dados 1", "Algoritmos 1", "Cálculo 2" e "Cálculo 1", que é a cadeia necessária para cursar a disciplina de origem.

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
    ├── graph.test.js
    └── algorithms.test.js
```

## Testes

```bash
npm test
```

Os testes cobrem as operações sobre a estrutura de dados e os algoritmos de grafos, incluindo BFS, DFS, ordenação topológica, componentes fortemente conexas e contagem de impacto. Os casos automatizados ficam no diretório `tests/`.

## Observações

- Os algoritmos do projeto são implementados manualmente em JavaScript, sem uso de bibliotecas prontas para grafos ou travessias.
- Disciplinas e pré-requisitos são salvos no LocalStorage e restaurados automaticamente ao abrir a aplicação; os dados não são enviados a um servidor.
- O projeto não exige instalação de dependências para execução em ambiente web.