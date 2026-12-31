// Contador escondido do Quizuai: só contagens, sem nome, resposta ou texto.
// Equipe: abrir qualquer página com ?equipe=1 marca este navegador como equipe.
// Para desmarcar: ?equipe=0
(function () {
  try {
    var params = new URLSearchParams(location.search);
    if (params.get("equipe") === "1") localStorage.setItem("quizuai-equipe", "1");
    if (params.get("equipe") === "0") localStorage.removeItem("quizuai-equipe");
    var equipe = localStorage.getItem("quizuai-equipe") === "1";
    var pagina = location.pathname.replace(/^\/|\/$/g, "");
    var ref = document.referrer || "";
    var origem = "direto";
    if (/google\./.test(ref)) origem = "google";
    else if (/facebook\.|fb\./.test(ref)) origem = "facebook";
    else if (/instagram\./.test(ref)) origem = "instagram";
    else if (/whatsapp/.test(ref)) origem = "whatsapp";
    else if (ref && ref.indexOf("quizuai.online") === -1) origem = "outro";
    var aparelho = /Mobi|Android|iPhone|iPad/.test(navigator.userAgent) ? "celular" : "computador";
    var enviados = {};
    function enviar(evento) {
      if (enviados[evento]) return;
      enviados[evento] = 1;
      try {
        fetch("https://quizuai-contador.quizuai.workers.dev/evento", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ pagina: pagina, evento: evento, origem: origem, aparelho: aparelho, equipe: equipe }),
          keepalive: true,
        }).catch(function () {});
      } catch (e) {}
    }
    enviar("abriu");
    // Terminou: envio do Tally ou resultado aparecendo na página.
    window.addEventListener("message", function (e) {
      try {
        var d = typeof e.data === "string" ? JSON.parse(e.data) : e.data;
        if (d && (d.event === "Tally.FormSubmitted" || d.type === "Tally.FormSubmitted")) enviar("terminou");
      } catch (err) {}
    });
    if (window.Tally && Tally.on) Tally.on("Tally.FormSubmitted", function () { enviar("terminou"); });
    var alvos = ["ai-result", "resultado", "result", "leitura", "tela-final", "final"];
    var obs = new MutationObserver(function () {
      for (var i = 0; i < alvos.length; i++) {
        var el = document.getElementById(alvos[i]);
        if (el && el.offsetParent !== null && (el.innerText || "").length > 80) { enviar("terminou"); obs.disconnect(); return; }
      }
    });
    obs.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["style", "class", "hidden"] });
    setTimeout(function () { obs.disconnect(); }, 10 * 60 * 1000);
    // Compartilhou: clique em botão de compartilhar.
    document.addEventListener("click", function (e) {
      var t = e.target.closest("button, a");
      if (t && /compartilh/i.test(t.innerText || t.textContent || "")) enviar("compartilhou");
    }, true);
  } catch (e) {}
})();
