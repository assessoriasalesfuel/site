/* =========================================================
   CONFIGURAÇÃO — edite só aqui
   numero:   código do país + DDD + número, só dígitos.
   mensagem: texto que já aparece digitado ao abrir a conversa
             (botões sem mensagem própria).
   ========================================================= */
const CONFIG = {
  numero: "5585996543228",
  mensagem: "Olá! Vim pelo site da Assessoria Sales Fuel e quero saber mais.",
  instagram: "",   // ex.: "https://www.instagram.com/assessoriasalesfuel/"
  facebook: "",    // ex.: "https://www.facebook.com/assessoriasalesfuel"
};

/* Notificações que aparecem no celular da seção "Para quem é"
   (mensagens típicas de clientes de vários tipos de negócio). */
const NOTIFICACOES = [
  { nome: "Mariana", msg: "Oi! Vi o anúncio da avaliação gratuita. Ainda tem horário? 😊" },
  { nome: "Carlos", msg: "Boa noite! O combo do anúncio ainda está valendo?" },
  { nome: "Fernanda", msg: "Tem esse modelo no tamanho 38? Vi no Instagram." },
  { nome: "Rafael", msg: "Queria um orçamento para o serviço do anúncio." },
  { nome: "Juliana", msg: "Olá! Gostaria de marcar uma consulta. Tem horário à tarde?" },
  { nome: "Pedro", msg: "Esse produto ainda tem em estoque? Entrega na minha cidade?" },
  { nome: "Camila", msg: "Vi o anúncio do curso. Como faço para me inscrever?" },
  { nome: "Lucas", msg: "Oi! Vi seu anúncio e gostaria de agendar um atendimento." },
];

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

/* ---------- Links do WhatsApp ---------- */
const linkWhats = (msg) => `https://wa.me/${CONFIG.numero}?text=${encodeURIComponent(msg || CONFIG.mensagem)}`;
$$(".js-whatsapp").forEach((a) => { a.href = linkWhats(a.dataset.msg); });

/* ---------- Rastreamento (Meta): contatos e interesse ---------- */
const rastrear = (evento, dados) => { if (typeof window.rastrear === "function") window.rastrear(evento, dados); };
// Contact: cada botão de WhatsApp diz de onde veio o clique (topo, passos ou chamada final)
$$(".js-whatsapp").forEach((a) => {
  const local = a.closest(".hero") ? "WhatsApp - topo" : a.closest(".steps__cta") ? "WhatsApp - como funciona" : "WhatsApp - chamada final";
  a.addEventListener("click", () => rastrear("Contact", { content_name: local }));
});
$$('a[href^="tel:"]').forEach((a) => a.addEventListener("click", () => rastrear("Contact", { content_name: "Telefone - rodapé" })));
$$('a[href^="mailto:"]').forEach((a) => a.addEventListener("click", () => rastrear("Contact", { content_name: "E-mail - rodapé" })));
// ViewContent: uma vez, quando a pessoa chega em "Como funciona"
const secaoComo = $("#como-funciona");
if (secaoComo && "IntersectionObserver" in window) {
  const obsComo = new IntersectionObserver(([e]) => {
    if (e.isIntersecting) { rastrear("ViewContent", { content_name: "Como funciona" }); obsComo.disconnect(); }
  }, { threshold: 0.25 });
  obsComo.observe(secaoComo);
}

/* ---------- Telefone formatado: (85) 99654-3228 ---------- */
const dig = CONFIG.numero.replace(/\D/g, "").replace(/^55/, "");
if (dig.length >= 10) {
  $$(".js-numero").forEach((el) => { el.textContent = `(${dig.slice(0, 2)}) ${dig.slice(2, -4)}-${dig.slice(-4)}`; });
  $$(".js-tel").forEach((a) => { a.href = `tel:+55${dig}`; });
}

/* ---------- Ano no rodapé ---------- */
const ano = document.getElementById("ano");
if (ano) ano.textContent = new Date().getFullYear();

/* ---------- Topo: sombra ao rolar + menu do celular ---------- */
const header = $(".header");
const burger = $(".js-burger");
const menu = $("#menu");
window.addEventListener("scroll", () => header.classList.toggle("is-scrolled", window.scrollY > 10), { passive: true });
if (burger && menu) {
  const toggle = (open) => { burger.setAttribute("aria-expanded", open); menu.classList.toggle("is-open", open); };
  burger.addEventListener("click", () => toggle(burger.getAttribute("aria-expanded") !== "true"));
  $$("a", menu).forEach((a) => a.addEventListener("click", () => toggle(false)));
}

/* ---------- Observadores ---------- */
const onceVisible = (el, fn, threshold = 0.12) => {
  if (!("IntersectionObserver" in window)) { fn(); return; }
  const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { fn(); io.disconnect(); } }, { threshold, rootMargin: "0px 0px -30px 0px" });
  io.observe(el);
};
// entrada suave em cascata
$$(".reveal").forEach((el) => {
  const sib = [...el.parentElement.children].filter((c) => c.classList.contains("reveal"));
  const i = sib.indexOf(el);
  if (i > 0) el.style.setProperty("--rd", `${Math.min(i, 5) * 0.09}s`);
  onceVisible(el, () => el.classList.add("is-visible"));
});
// animações em loop só rodam enquanto o bloco está na tela
if ("IntersectionObserver" in window) {
  const play = new IntersectionObserver((ents) => ents.forEach((e) => e.target.classList.toggle("is-playing", e.isIntersecting)), { threshold: 0.2 });
  $$("[data-play]").forEach((el) => play.observe(el));
} else { $$("[data-play]").forEach((el) => el.classList.add("is-playing")); }

/* ---------- O problema: curtidas subindo / mensagens acumulando ---------- */
const likes = $(".js-likes"), unread = $(".js-unread");
let tick = null;
const pains = $(".pains");
if (pains && !reduceMotion) {
  new IntersectionObserver(([e]) => {
    clearInterval(tick);
    if (e.isIntersecting) tick = setInterval(() => {
      if (likes) likes.textContent = Number(likes.textContent) + Math.ceil(Math.random() * 3);
      if (unread && Math.random() > .55) unread.textContent = Number(unread.textContent) + 1;
    }, 650);
  }).observe(pains);
}

/* ---------- Como funciona: linha do tempo acompanha a rolagem ---------- */
const stepsEl = $(".js-steps"), rail = $(".js-rail");
const steps = $$(".step");
if (stepsEl && rail) {
  const update = () => {
    const r = stepsEl.getBoundingClientRect();
    const mid = window.innerHeight * 0.55;
    const p = Math.min(1, Math.max(0, (mid - r.top) / r.height));
    rail.style.height = `${p * 100}%`;
    steps.forEach((s) => {
      const n = $(".step__num", s).getBoundingClientRect();
      s.classList.toggle("is-reached", n.top < mid);
    });
  };
  update();
  window.addEventListener("scroll", () => requestAnimationFrame(update), { passive: true });
  window.addEventListener("resize", update);
}

/* ---------- Redes sociais (rodapé) ---------- */
$$(".js-instagram").forEach((a) => { if (CONFIG.instagram) a.href = CONFIG.instagram; });
$$(".js-facebook").forEach((a) => { if (CONFIG.facebook) a.href = CONFIG.facebook; });

/* ---------- Para quem é: clientes chamando no celular ---------- */
const lista = $(".js-notifs");
if (lista) {
  const ico = '<span class="notif__ico"><svg viewBox="0 0 24 24"><use href="#i-wa"/></svg></span>';
  const card = (n, quando) => {
    const d = document.createElement("div");
    d.className = "notif";
    d.innerHTML = `${ico}<span><span class="notif__top"><b>${n.nome}</b><small>${quando}</small></span><p>${n.msg}</p></span>`;
    return d;
  };
  // começa com três mensagens já na tela
  let k = 3;
  ["agora", "2 min", "5 min"].forEach((q, i) => lista.appendChild(card(NOTIFICACOES[i], q)));
  const chegar = () => {
    if (document.hidden) return;
    $$(".notif small", lista).forEach((sm, i) => { sm.textContent = ["1 min", "3 min", "6 min", "9 min"][i] || "agora"; });
    const novo = card(NOTIFICACOES[k++ % NOTIFICACOES.length], "agora");
    novo.classList.add("is-in");
    lista.prepend(novo);
    // a mais antiga sai de cena (no máximo 4 na tela)
    $$(".notif", lista).slice(4).forEach((n) => { n.classList.add("is-out"); setTimeout(() => lista.removeChild(n), 380); });
  };
  if (!reduceMotion && "IntersectionObserver" in window) {
    let timer = null;
    new IntersectionObserver(([e]) => {
      clearInterval(timer);
      if (e.isIntersecting) timer = setInterval(chegar, 2200);
    }, { threshold: 0.3 }).observe(lista);
  }
}

/* ---------- Dúvidas: abre/fecha suave, uma por vez ---------- */
const faqs = $$(".js-faq details");
const animar = (d, abrir) => {
  const a = $(".faq__a", d);
  if (reduceMotion) { d.open = abrir; return; }
  if (abrir) {
    d.open = true;
    const h = a.scrollHeight;
    a.animate([{ height: "0px", opacity: 0 }, { height: `${h}px`, opacity: 1 }], { duration: 380, easing: "cubic-bezier(.22,1,.36,1)" });
  } else {
    const h = a.scrollHeight;
    a.animate([{ height: `${h}px`, opacity: 1 }, { height: "0px", opacity: 0 }], { duration: 280, easing: "ease" }).onfinish = () => { d.open = false; };
  }
};
faqs.forEach((d) => $("summary", d).addEventListener("click", (e) => {
  e.preventDefault();
  const abrir = !d.open;
  if (abrir) faqs.forEach((o) => { if (o !== d && o.open) animar(o, false); });
  animar(d, abrir);
}));

/* ---------- Vídeo: começa sozinho (também no celular), sem som; pausa fora da tela ----------
   Celulares só deixam o vídeo tocar sozinho se ele estiver sem som e "inline".
   Mesmo assim, alguns bloqueiam (iPhone em Economia de Energia, Android com economia de dados,
   navegador interno do Instagram/Facebook). Por isso: tenta ao carregar, tenta de novo quando
   os dados chegam e, se ainda estiver bloqueado, começa no primeiro toque ou rolagem da pessoa. */
$$(".js-video").forEach((v) => {
  v.muted = true; v.defaultMuted = true; v.playsInline = true;
  v.setAttribute("muted", ""); v.setAttribute("playsinline", ""); v.setAttribute("webkit-playsinline", "");
  let visivel = true;
  const tocar = () => { if (visivel && v.paused) { const p = v.play(); if (p) p.catch(() => {}); } };

  tocar();
  ["loadedmetadata", "loadeddata", "canplay"].forEach((ev) => v.addEventListener(ev, tocar));
  document.addEventListener("visibilitychange", () => { if (!document.hidden) tocar(); });

  // Se o aparelho bloqueou o autoplay, o primeiro gesto da pessoa (tocar, rolar, clicar) libera o vídeo
  const gestos = ["touchstart", "touchend", "pointerdown", "click", "scroll", "keydown"];
  const liberar = () => {
    if (!v.paused) { gestos.forEach((g) => window.removeEventListener(g, liberar)); return; }
    const p = v.play(); // dentro do gesto: o aparelho autoriza o vídeo de vez
    if (p) p.then(() => { gestos.forEach((g) => window.removeEventListener(g, liberar)); if (!visivel) v.pause(); }).catch(() => {});
  };
  gestos.forEach((g) => window.addEventListener(g, liberar, { passive: true }));
  v.addEventListener("click", tocar);

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([e]) => { visivel = e.isIntersecting; if (visivel) tocar(); else v.pause(); }, { threshold: 0.2 }).observe(v);
  }
});

/* ---------- Notebook: um só desenho (300px) em todos os aparelhos; só a escala muda ---------- */
const notebooks = $$(".laptop");
const encaixarNotebooks = () => {
  const vw = document.documentElement.clientWidth;
  const livre = vw - 50;                       // folga de 25px de cada lado no celular
  const maximo = vw >= 980 ? 1.4 : 1.25;       // computador: 420px de tela; tablet: 375px
  notebooks.forEach((n) => {
    n.style.transform = "none";
    n.style.marginBottom = "0px";
    const largura = $(".laptop__deck", n).getBoundingClientRect().width; // o teclado em perspectiva é a parte mais larga
    const s = Math.min(maximo, livre / largura);
    if (Math.abs(s - 1) > 0.005) {
      n.style.transform = `scale(${s.toFixed(4)})`;
      n.style.marginBottom = `${(s - 1) * (n.offsetHeight + 12)}px`;
    }
  });
};
if (notebooks.length) {
  encaixarNotebooks();
  let t;
  window.addEventListener("resize", () => { clearTimeout(t); t = setTimeout(encaixarNotebooks, 100); });
}
