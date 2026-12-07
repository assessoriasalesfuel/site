# Site Assessoria Sales Fuel

## Arquivos
- `index.html` — página principal
- `termos-de-uso.html` e `politica-de-privacidade.html` — documentos legais (modelos: vale revisar com um advogado)
- `style.css` — visual (cores no topo, em `:root`). Base pensada para celular.
- `script.js` — WhatsApp, tipos de negócio da seção "Para quem é" e animações
- `assets/` — logos, favicon, foto de perfil, vídeo do topo e capa
- `fonte-video/` — arquivos para gerar o vídeo do topo (NÃO precisa ir para a hospedagem)

## Estrutura da página (cada seção responde uma pergunta nova)
1. Topo (escuro) — o que é + vídeo
2. O problema — 3 cenas animadas
3. Como funciona (escuro) — 4 passos com telas animadas
4. Para quem é — escolha o tipo de negócio e veja as mensagens que os anúncios trazem
5. Dúvidas frequentes
6. Chamada final (implantação grátis, 3 dias úteis, sem fidelidade)
7. Rodapé com contato, razão social e CNPJ

## Editar
- **WhatsApp:** `script.js` → `CONFIG.numero` (só dígitos, com 55 + DDD).
- **Instagram e Facebook (ícones do rodapé):** `script.js` → `CONFIG.instagram` e `CONFIG.facebook` (link completo do perfil).
- **Mensagens do celular em "Para quem é":** `script.js` → lista `NOTIFICACOES`.
- **Botões de WhatsApp:** ficam só em 3 pontos (topo, depois dos 4 passos e chamada final), todos no mesmo padrão verde.
- **E-mail e dados da empresa:** rodapé no fim do `index.html`.

## Vídeo do topo
Animação em `fonte-video/intro.html` (roteiro no topo do arquivo).
- Ver ao vivo: abra `fonte-video/intro.html?play` no navegador.
- Gerar o MP4 (Node + Edge/Chrome + ffmpeg), dentro de `fonte-video`: `node capturar.mjs --out ../assets/video-salesfuel.mp4`
  (leva cerca de 30 minutos; quadros soltos para conferir: `node capturar.mjs --stills 1,5,9`)

## Testar no computador
Na pasta do site: `python -m http.server 5510` e abra http://localhost:5510

## Publicar na Hostinger
Envie `index.html`, `termos-de-uso.html`, `politica-de-privacidade.html`, `style.css`, `script.js` e a pasta `assets` para `public_html`.
