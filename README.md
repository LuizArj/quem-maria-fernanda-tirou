# 🎁 Quem Maria Fernanda Tirou? — v2

App de amigo secreto de Natal, 100% gratuito (GitHub Pages + Firebase Spark).

## O que tem
- **Dois modos de grupo**
  - 🎲 **Sortear pelo app** — sorteio com restrições (casais não se tiram), cada pessoa recebe um **link pessoal secreto**. Quem esquecer, abre o link de novo.
  - 📜 **Já sorteamos no papel** — cada um escolhe quem é (o nome fica preso ao aparelho) e marca quem tirou; quando só falta quem esqueceu, o app deduz. Revelação só uma vez + tela de "mistério resolvido" com arte para compartilhar.
- **Lista de desejos** de cada participante (no modo app, a de quem você tirou aparece primeiro).
- **Perguntas anônimas** com mural e respostas.
- **Evento**: data, hora, local, valor, observações e contagem regressiva.
- **Painel do organizador** (link secreto de organizador): editar evento, reenviar links, refazer sorteio, liberar nome, apagar marcação, permitir ver de novo, apagar perguntas.
- **Tempo real** (Firebase SDK) e **PWA** (instala na tela inicial; service worker "rede primeiro" para nunca ficar preso em versão velha).
- Pisca-pisca, neve, confete e sininhos (com botão para desligar).

## Segurança (resumo)
- Login **anônimo invisível** do Firebase: cada aparelho tem um ID.
- Modo papel: **um aparelho = um nome**; só o dono do nome marca/descobre/escreve desejos/responde.
- Modo app: resultados em `resultados/` só podem ser lidos por quem tem a chave do link pessoal (validada pelas regras). Tokens ficam em `segredos/`, ilegíveis para todos (exceto convites, para o organizador).
- O app não diz mais se um nome "já foi tirado" (isso permitia testar até achar a resposta).
- Limites conhecidos: no modo papel, a dedução roda no aparelho, então alguém com conhecimento técnico poderia calculá-la pelo console; no modo app, o sorteio é gerado no aparelho do organizador.

## Configuração do Firebase
1. **Authentication → Método de login → Anônimo → Ativar**.
2. **Adicionar app Web** e colar o `firebaseConfig` em `config.js` (campo `firebase`).
3. **Realtime Database → Regras**: colar `database.rules.json` e **Publicar**.

Sem `firebase` em `config.js`, o app roda em **modo demonstração** (localStorage + simulador das regras em `demo.js`).

## Arquivos
`index.html` (layout/estilo) · `app.js` (app) · `config.js` · `demo.js` (modo demo + simulador de regras) · `database.rules.json` · `vendor/firebase.js` (SDK 13 empacotado) · `sw.js` · `manifest.webmanifest` · `icons/`
