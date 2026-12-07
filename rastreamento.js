/* =========================================================
   RASTREAMENTO — Meta Pixel + API de Conversões
   Cada evento vai pelos dois caminhos com o MESMO id, para o
   Meta contar uma vez só (deduplicação):
     1) navegador: Pixel (fbq)
     2) servidor:  api/meta.php → API de Conversões (token fica só no servidor)
   Eventos usados:
     PageView    → toda página aberta
     ViewContent → visitante chegou na seção "Como funciona"
     Contact     → clique em WhatsApp, telefone ou e-mail
   ========================================================= */
(function () {
  var PIXEL_ID = "1334903205155707";
  var ENDPOINT = "api/meta.php";

  /* Código base do Meta Pixel (oficial) */
  !function (f, b, e, v, n, t, s) {
    if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
    if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = "2.0"; n.queue = [];
    t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
  }(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
  fbq("init", PIXEL_ID);

  var novoId = function () {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 10);
  };

  /* O servidor só existe no site publicado (com PHP). No computador local, só o Pixel roda. */
  var temServidor = location.protocol === "https:";

  var enviarServidor = function (evento, id, dados) {
    if (!temServidor) return;
    var corpo = JSON.stringify({ evento: evento, id: id, url: location.href, dados: dados || {} });
    try {
      if (navigator.sendBeacon && navigator.sendBeacon(ENDPOINT, new Blob([corpo], { type: "application/json" }))) return;
      fetch(ENDPOINT, { method: "POST", body: corpo, keepalive: true, headers: { "Content-Type": "application/json" } });
    } catch (e) { /* rastreamento nunca pode quebrar o site */ }
  };

  window.rastrear = function (evento, dados) {
    var id = novoId();
    fbq("track", evento, dados || {}, { eventID: id });
    enviarServidor(evento, id, dados);
  };

  window.rastrear("PageView");
})();
