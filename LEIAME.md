# Buckets

## Supabase
1. Crie um projeto em supabase.com.
2. Em SQL Editor, rode todo o `supabase/schema.sql` (se você já rodou a versão anterior, não rode de novo).
3. Em Authentication > Users, crie seu usuário (e-mail e senha). Desative novos cadastros (sign ups).
4. No SQL Editor, torne-se admin:
   `insert into admins select id from auth.users where email = 'SEU@EMAIL.com';`
5. Copie a URL do projeto e a chave anon/publishable para o topo do script no `index.html`.

## GitHub Pages
1. Crie um repositório e envie tudo que está dentro da pasta `buckets` (o `index.html` fica na raiz).
2. Settings > Pages > Deploy from a branch > `main` / root.

## Uso
Painel admin: cadastre os jogadores, abra a votação do jogo e envie o link no grupo.

## Raridades (nota geral = média dos 6 atributos x 20, máximo 99)
Novato: sem votos. Bronze: até 49. Prata: 50-64. Ouro: 65-79. Diamante: 80-89. Lenda: 90+.

## IA gratuita (Cloudflare Workers AI)
1. Crie uma conta grátis em dash.cloudflare.com e fique no plano Free (sem cartão).
2. Em Workers AI > Use REST API, copie o Account ID e crie um API token.
3. No Supabase, em Edge Functions > Secrets, crie `CF_ACCOUNT_ID` e `CF_API_TOKEN`.
4. Em Edge Functions, crie uma função chamada `gerar-carta`, cole o conteúdo de `supabase/functions/gerar-carta/index.ts` e faça o deploy.

A foto é enviada à Cloudflare para gerar a imagem: peça autorização a cada jogador.
