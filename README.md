# ✍️ Suite de Edição Inteligente | Bem Mais Valor

![React](https://img.shields.io/badge/Frontend-React%2019-61DAFB)
![TypeScript](https://img.shields.io/badge/Language-TypeScript-3178C6)
![Vite](https://img.shields.io/badge/Build-Vite-646CFF)
![Algorithm](https://img.shields.io/badge/Logic-Fuzzy%20Matching-orange)

## 📋 Sobre o Projeto

A **Suite de Edição Inteligente** é uma ferramenta de produtividade desenvolvida para padronizar e agilizar a comunicação escrita. O sistema processa textos em tempo real, aplicando regras de negócio para correção gramatical, expansão de abreviações e censura de termos restritos.

O grande diferencial técnico é a implementação do **Algoritmo de Levenshtein** (Fuzzy Logic), que identifica e corrige palavras mesmo que tenham sido digitadas com erros leves de grafia.

## ✨ Funcionalidades Principais

* **⚡ Processamento em Tempo Real:** Correção instantânea enquanto o usuário digita ou cola o texto.
* **🧠 Motor de Inteligência:**
    * **Substituição Inteligente:** Troca termos informais por padrão corporativo.
    * **Fuzzy Matching:** Corrige erros de digitação (Ex: "voce" -> "você", "concerteza" -> "com certeza").
    * **Blacklist:** Filtra palavras restritas ou inadequadas.
* **📊 Métricas de Produtividade:** Calcula caracteres, palavras e o "Tempo Economizado" estimado pelo uso da ferramenta.
* **📋 Utilitários:** Botão de cópia rápida com feedback visual (Toast notifications).
* **🎨 UI Moderna:** Interface limpa desenvolvida com **Tailwind CSS** (via classes utilitárias) e ícones **Lucide-React**.

## 🚀 Tecnologias Utilizadas

* **Core:** React 19, TypeScript
* **Build Tool:** Vite
* **Estilização:** CSS Modules / Styled Components logic inside JS
* **Icons:** Lucide React
* **Notifications:** Sonner

## 📦 Como Rodar Localmente

### Pré-requisitos
* Node.js 18+

### Passo a Passo

1.  **Clone o repositório**
    ```bash
    git clone [https://github.com/IoT-Luiz-Filipe99/suite-edicao-inteligente.git](https://github.com/IoT-Luiz-Filipe99/suite-edicao-inteligente.git)
    cd suite-edicao-inteligente
    ```

2.  **Instale as dependências**
    ```bash
    npm install
    ```

3.  **Execute o Projeto**
    ```bash
    npm run dev
    ```

4.  **Acesse**
    O navegador abrirá automaticamente em: `http://localhost:5173`

## ⚙️ Estrutura de Dados

O motor de inteligência consome arquivos JSON localizados em `src/data/`:
* `subpalavras.json`: Dicionário de sinônimos/correções.
* `abrev.json`: Lista de abreviações para expansão.
* `restritas.json`: Termos proibidos.

## 📄 Licença

Este projeto está sob a licença MIT.