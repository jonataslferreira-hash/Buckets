# Buckets

## Supabase (já configurado)
O projeto "Buckets" já foi criado, o SQL de `supabase/schema.sql` já foi executado e a
função `gerar-carta` já foi publicada. A URL e a chave pública já estão no topo do `js/app.js`.

Os cadastros públicos de conta já foram desligados; só você consegue entrar no painel.

Falta só criar o seu usuário admin:
1. Em supabase.com, abra o projeto Buckets > Authentication > Users > Add user > Create user.
   Crie com seu e-mail e uma senha e **marque "Auto Confirm User"** (senão o login não entra).
2. No SQL Editor, rode uma vez:
   `insert into admins select id from auth.users where email = 'SEU@EMAIL.com';`
   Depois é só entrar em Painel admin no site com esse e-mail e senha.

## GitHub Pages
1. Crie um repositório público e envie tudo que está dentro da pasta `buckets` (o `index.html` fica na raiz).
2. Settings > Pages > Deploy from a branch > `main` / root.

## Uso
Painel admin: cadastre os jogadores, abra a votação do jogo e envie o link no grupo.

## Raridades (nota geral = média dos 6 atributos x 20, máximo 99)
Novato: sem votos. Bronze: até 49. Prata: 50-64. Ouro: 65-79. Diamante: 80-89. Lenda: 90+.

## IA gratuita (Cloudflare Workers AI)
1. Crie uma conta grátis em dash.cloudflare.com e fique no plano Free (sem cartão).
2. Em Workers AI > Use REST API, copie o Account ID e crie um API token.
3. No Supabase, em Edge Functions > Secrets, crie `CF_ACCOUNT_ID` e `CF_API_TOKEN`.
4. A função `gerar-carta` já está publicada; é só criar os dois secrets acima.

A foto é enviada à Cloudflare para gerar a imagem: peça autorização a cada jogador.
