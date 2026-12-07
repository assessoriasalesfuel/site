# Site Assessoria Sales Fuel

## Arquivos
- `index.html` — página principal
- `termos-de-uso.html` e `politica-de-privacidade.html` — documentos legais (modelos: vale revisar com um advogado)
- `style.css` — visual (cores no topo, em `:root`). Base pensada para celular.
- `script.js` — WhatsApp, tipos de negócio da seção "Para quem é" e animações
- `rastreamento.js` — Meta Pixel (ID 1334903205155707) + envio dos eventos para a API de Conversões
- `api/meta.php` — API de Conversões do Meta (roda no servidor, com PHP)
- `api/config.php` — **token secreto** do Meta. Não vai para o GitHub; modelo em `api/config.exemplo.php`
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

## Rastreamento (Meta)
Eventos enviados pelo navegador (Pixel) e pelo servidor (API de Conversões), com o mesmo ID para não contar duas vezes:
- **PageView** — toda página aberta
- **ViewContent** — chegou na seção "Como funciona"
- **Contact** — clique em WhatsApp (topo, como funciona ou chamada final), telefone ou e-mail. O local do clique vai em `content_name`.

No computador (localhost) só o Pixel funciona; a API de Conversões só roda no site publicado (HTTPS + PHP).

Testar: Gerenciador de Eventos → Testar eventos → copie o código (ex.: TEST12345), cole em `META_TEST_CODE` no `api/config.php` da hospedagem, navegue no site e confira os eventos chegando como "Navegador" e "Servidor". Depois apague o código.

## Publicar na Hostinger
Envie para `public_html`: `index.html`, `termos-de-uso.html`, `politica-de-privacidade.html`, `style.css`, `script.js`, `rastreamento.js` e as pastas `assets` e `api`.
O `api/config.php` (com o token) não está no GitHub: envie esse arquivo direto pelo Gerenciador de Arquivos da Hostinger.

## Publicar na VPS (Easypanel)
O repositório tem um `Dockerfile` (Apache + PHP). No serviço do Easypanel:
1. **Fonte → Github:** Repositório `assessoriasalesfuel/site`, Ramo `main`, Caminho de Build `/`.
2. **Construção:** escolha **Dockerfile** (arquivo `Dockerfile`).
3. **Ambiente:** `META_TOKEN=<token da API de Conversões>` (opcional: `META_TEST_CODE=TEST12345` durante o teste).
4. **Domínios:** domínio do site apontando para a porta **80**, com HTTPS.
5. **Implantar.** A cada `git push`, clique em Implantar de novo (ou ative o deploy automático).
