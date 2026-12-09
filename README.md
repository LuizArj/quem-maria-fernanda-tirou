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

## 🎮 Jogos de Natal (Modo TV)
Abra `…/#CÓDIGO/tv` no notebook ligado na TV (ou no navegador da Smart TV). O organizador controla pela aba **🎮 Jogos** no celular; cada participante joga pelo próprio celular.
- **🎁 Revelação com palpites** — quem entrega dá pistas, todos chutam no celular, a TV revela. Corrente automática: quem recebeu entrega o próximo.
- **🎨 Imagem & Ação** — quem desenha vê a palavra e desenha no celular; o desenho aparece ao vivo na TV; os outros chutam (90 s).
- **🏆 Melhores do ano** — *antes da festa*, na aba 🎉 Festa → "Preparar a festa", cada um manda indicações por categoria (quem/o quê + a história), até o prazo definido pelo organizador. Na festa, todos votam ao vivo entre as indicações, com barras e pódio na TV. Categorias editáveis.
- **❓ Quiz de Natal** — 20 perguntas prontas + perguntas sobre a família criadas pelo organizador.
- Placar único somado de todos os jogos; QR code na TV para entrar.

Grupos antigos (v1) podem ser atualizados pelo organizador com o botão **Atualizar este grupo** — tudo que já foi marcado continua valendo.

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
`index.html` (layout/estilo) · `app.js` (app) · `jogos.js` (jogos e Modo TV) · `vendor/qr.js` · `config.js` · `demo.js` (modo demo + simulador de regras) · `database.rules.json` · `vendor/firebase.js` (SDK 13 empacotado) · `sw.js` · `manifest.webmanifest` · `icons/`
