# 🎁 Quem Maria Fernanda Tirou?

App de Natal para amigo secreto: cada participante marca quem tirou e, quando só falta quem esqueceu, o app deduz quem essa pessoa tirou.

- Sem login: o organizador cria o grupo com os participantes e recebe um **código de 6 letras** (e um link `…/#CODIGO`).
- Cada pessoa entra, **seleciona** quem é e quem tirou (não digita nada).
- Ninguém vê quem tirou quem; a tela mostra só quem já marcou.
- A dedução considera que ninguém tira a si mesmo, então às vezes descobre mesmo faltando 2 ou 3 pessoas.
- Uma pessoa não pode marcar duas vezes, e um mesmo nome não pode ser tirado duas vezes (aviso de "alguém marcou errado").

## Configurar o banco (Firebase, grátis, ~3 min)

1. Acesse https://console.firebase.google.com → **Adicionar projeto** (pode desativar o Analytics).
2. Menu **Build → Realtime Database → Criar banco de dados** → escolha a região → **Iniciar no modo bloqueado**.
3. Aba **Regras**: cole o conteúdo de `database.rules.json` e clique em **Publicar**.
4. Copie a URL do banco (ex.: `https://seu-projeto-default-rtdb.firebaseio.com`).
5. No `index.html`, preencha `window.FIREBASE_DB_URL = "…"` com essa URL.

Sem a URL, o app roda em **modo demonstração** (dados só no aparelho).

## Publicar no GitHub Pages

Settings → Pages → Source: **Deploy from a branch** → `main` / `(root)` → Save.
O app fica em `https://<usuario>.github.io/quem-maria-fernanda-tirou/`.

## Regras de segurança

- Ninguém consegue listar todos os grupos, só abrir um pelo código.
- Um grupo não pode ser sobrescrito depois de criado.
- A marcação de cada pessoa não pode ser alterada depois de feita (se alguém errar, apague o item `tiradas/pN` pelo console do Firebase).
- O alvo fica embaralhado no banco para ninguém ver por acidente. Não é criptografia: é um app de família.
