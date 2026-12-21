"use strict";
(() => {
  const es = document.documentElement.lang === "es";
  const key = "webpix-analytics-consent";
  let loaded = false;
  function start() {
    if (loaded) return;
    loaded = true;
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    window.gtag = gtag;
    gtag("js", new Date());
    gtag("config", "G-HXVES4KEYM", {allow_google_signals: false, allow_ad_personalization_signals: false});
    const script = document.createElement("script");
    script.async = true;
    script.src = "https://www.googletagmanager.com/gtag/js?id=G-HXVES4KEYM";
    document.head.appendChild(script);
  }
  function show() {
    if (document.getElementById("consent-dialog")) return;
    const box = document.createElement("div"); box.id = "consent-dialog"; box.className = "consent";
    box.setAttribute("role", "dialog"); box.setAttribute("aria-label", es ? "Privacidad y anal?tica" : "Privacy and analytics");
    const p = document.createElement("p");
    p.textContent = es ? "WebPix procesa tus im?genes en tu dispositivo. Si aceptas, Google Analytics utiliza cookies y recibe datos de visita para medir el uso del sitio. Puedes cambiar tu elecci?n en Privacidad y anal?tica." : "WebPix processes your images on your device. If you accept, Google Analytics uses cookies and receives visit data to measure site usage. You can change your choice under Privacy & analytics.";
    const accept = document.createElement("button"); accept.textContent = es ? "Aceptar anal?tica" : "Accept analytics";
    const reject = document.createElement("button"); reject.textContent = es ? "Rechazar anal?tica" : "Reject analytics";
    const privacy = document.createElement("a"); privacy.href = "https://policies.google.com/privacy"; privacy.target = "_blank"; privacy.rel = "noopener noreferrer"; privacy.textContent = es ? "Privacidad de Google" : "Google privacy policy";
    accept.onclick = () => { localStorage.setItem(key, "yes"); box.remove(); start(); };
    reject.onclick = () => { const wasLoaded = loaded; localStorage.setItem(key, "no");
      for (const cookie of document.cookie.split(";")) {
        const name = cookie.trim().split("=")[0];
        if (name === "_ga" || name.startsWith("_ga_")) {
          for (const domain of ["", "; domain=" + location.hostname, "; domain=.giovanniromero.dev"]) document.cookie = name + "=; Max-Age=0; path=/" + domain;
        }
      }
      box.remove(); if (wasLoaded) location.reload(); };
    box.append(p, accept, reject, privacy); document.body.append(box);
  }
  document.getElementById("privacy-settings").addEventListener("click", show);
  if (localStorage.getItem(key) === "yes") start();
  else if (!localStorage.getItem(key)) show();
})();
