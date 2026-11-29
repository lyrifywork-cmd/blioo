# Blioo — Link in Bio

Primeira página oficial: **Lyrify Music** → `blioo.app/lyrify`

## Estrutura (pensada pra escalar)

```
blioo/
├── index.html                  # Shell da página (só estrutura, sem dados fixos)
├── vercel.json                 # Rotas /@usuario, headers, clean URLs
├── data/
│   └── profiles.json           # FONTE ÚNICA DE DADOS - todos os perfis
├── profiles/
│   └── lyrify.json             # 1 arquivo por perfil (espelho, fácil de editar)
├── assets/
│   ├── css/style.css           # Design System (cores, botões, glass)
│   ├── js/app.js               # Engine: lê JSON e renderiza a página
│   └── images/
│       ├── bg-gradient.jpg     # Fundo gradiente (sem logo)
│       └── avatar-lyrify.jpg   # Avatar = logo
└── README.md
```

**Por que modular?**
- `index.html` não tem link fixo → trocar link = editar JSON, não HTML
- `style.css` separado → mudar o visual da plataforma inteira em 1 arquivo
- `app.js` separado → mesma lógica serve pra 1 ou 10.000 perfis
- `profiles.json` → adicionar usuário novo = copiar um bloco, não copiar página

## Como subir no Vercel (2 min)

### Opção A - GitHub (recomendado, atualiza sozinho)
1. Crie um repo no GitHub chamado `blioo`
2. Suba TODA a pasta `blioo/` (mantenha a estrutura)
3. Em vercel.com/new → Import Git Repository → escolha `blioo`
4. Framework: **Other** / Root: `./` → Deploy
5. Link vai ficar: `blioo.vercel.app`

### Opção B - Vercel CLI
```bash
npm i -g vercel
cd blioo
vercel
```

## Como conectar domínio próprio (tirar o .vercel.app)
1. Compre o domínio (ex: `blioo.app` no Cloudflare / `blioo.com.br` no Registro.br)
2. No Vercel: Project → Settings → Domains → Add `blioo.app`
3. Copie os DNS que o Vercel mostrar e cole no painel do seu registrador
4. Aguarde 5-30 min → SSL automático, sem nome do Vercel no link

## Como adicionar um novo perfil (ex: @dyaegon)
1. Adicione a foto em `assets/images/avatar-dyaegon.jpg`
2. Copie `profiles/lyrify.json` → `profiles/dyaegon.json` e troque nome/bio/links
3. Copie o bloco do lyrify dentro de `data/profiles.json` e troque o slug para `dyaegon`
4. Pronto: `blioo.app/@dyaegon` ou `blioo.app/?u=dyaegon` já funciona

Não precisa duplicar HTML/CSS/JS.

## Como escalar depois (roadmap)
- **Fase 1 (agora):** JSON estático → rápido e grátis
- **Fase 2:** Trocar `data/profiles.json` por API / Supabase / Firebase → painel de edição
- **Fase 3:** Migrar `index.html` para Next.js no mesmo repo, mantendo `assets/` e `data/` como base
- **Fase 4:** VPS + Coolify/Dokploy se quiser hospedagem própria da Blioo

## URLs
- Perfil: `/@lyrify` ou `/?u=lyrify`
- App: https://play.google.com/store/apps/details?id=com.lyrify.music
- App (Google Play): https://play.google.com/store/apps/details?id=com.lyrify.music
- Instagram: https://www.instagram.com/lyrifyofc/
- YouTube Music (playlists do canal): https://music.youtube.com/@lyrifyofc/playlists
- TikTok: https://www.tiktok.com/@lyrifyofc

## Design atual (v19 — Noite acetinado / Linktree premium)
- Estrutura clássica de link-in-bio: avatar circular centralizado, nome, @handle, bio e pilha de botões largos.
- Fundo acetinado `#24302a → #101312 → #0b0d0c` com acento verde-lima `#c7f26b`.
- Botões de 56px com ícone à esquerda e seta à direita; primário em verde-lima, secundário translúcido.
- Tipografia: Manrope em todos os pesos, com tracking negativo no nome.
- Acessibilidade: contraste AA, foco visível em verde-lima, alvos >= 48px, `aria-live` no toast e `prefers-reduced-motion` respeitado.
- Favicon, ícones PWA 192/512 e OG image estática (1200×630) locais — sem CDN nem backend.
- UX mobile: textos entre 12 e 24px, alvos de toque de 48px, contraste secundário >= 7,5:1, feedback de pressão e `safe-area` respeitada.
- "✦ blioo" e o botão de compartilhar ficam fixos no topo da janela: largura da coluna no mobile e da janela em telas >= 860px; telas baixas compactam o espaçamento vertical.

## Publicação
- **Produção:** https://blioo.vercel.app (`/@lyrify`, `/p/lyrify`)
- **Espelho:** https://blioo-lyrify.vercel.app
- Deploy manual via Vercel CLI. O projeto `blioo` usa deploy prebuilt para respeitar o Root Directory `apps/web`; as rewrites e os headers vivem em `.vercel/output/config.json`.
- SEO: `robots.txt`, `sitemap.xml`, canonical único, OG image 1200×630 e JSON-LD `@graph` (WebSite + ProfilePage + MusicGroup).
