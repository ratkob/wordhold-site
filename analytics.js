// Google Analytics for this website, only after the visitor says yes (the law in Spain and the EU asks for that).
// Until then nothing is loaded from Google and no cookie is set. The same file is used on wordhold, solbrief and
// biblewithme.ratko.biz; only data-id on the script tag differs. Change it in all three.
(function () {
  "use strict";
  var tag = document.currentScript;
  var id = tag && tag.getAttribute("data-id");
  if (!id) return;

  var KEY = "analytics-choice";
  var MONTHS_13 = 395 * 24 * 60 * 60; // seconds: how long the choice and the cookies last
  var spanish = document.documentElement.lang === "es";
  var T = spanish ? {
    label: "Cookies",
    text: "¿Nos dejas usar cookies de Google Analytics para saber cuántas personas visitan esta web y qué páginas ayudan? Sin publicidad.",
    more: "Más información", yes: "Aceptar", no: "Rechazar", page: "/es/cookies/",
    isYes: "Ahora mismo: aceptadas.", isNo: "Ahora mismo: rechazadas.", isOpen: "Todavía no has elegido. No se usa ninguna cookie."
  } : {
    label: "Cookies",
    text: "May we use Google Analytics cookies to see how many people visit this website and which pages help? No advertising.",
    more: "Learn more", yes: "Accept", no: "Reject", page: "/cookies/",
    isYes: "Right now: accepted.", isNo: "Right now: rejected.", isOpen: "You haven't chosen yet. No cookies are used."
  };
  var PREFIX = "app"; // our cookies are app_ga and app_ga_<id>: ratko.biz has its own _ga, which browsers also show to this address
  var started = false;
  var banner = null;

  function read() {
    try {
      var saved = JSON.parse(localStorage.getItem(KEY));
      if (saved && Date.now() - saved.at < MONTHS_13 * 1000) return saved.choice;
    } catch (e) { /* storage blocked or unreadable: treated as no choice */ }
    // A browser that asks sites not to track is a no, without a question.
    return navigator.globalPrivacyControl ? "no" : null;
  }

  function gtag() { window.dataLayer.push(arguments); }

  function start() {
    window["ga-disable-" + id] = false;
    if (started) return;
    started = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = gtag;
    gtag("consent", "default", { analytics_storage: "denied", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" });
    gtag("consent", "update", { analytics_storage: "granted" });
    // "set", not the settings of "config": Google's tag starts by itself and ignores those (seen 27 Dec 2026).
    gtag("set", {
      cookie_prefix: PREFIX,
      cookie_domain: location.hostname, // not shared with ratko.biz and the other apps' sites
      cookie_expires: MONTHS_13,
      cookie_update: false,
      allow_google_signals: false,
      allow_ad_personalization_signals: false
    });
    gtag("js", new Date());
    gtag("config", id);
    var script = document.createElement("script");
    script.async = true;
    script.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(id);
    document.head.appendChild(script);
  }

  function stop() {
    window["ga-disable-" + id] = true;
    document.cookie.split(";").forEach(function (part) {
      var name = part.split("=")[0].trim();
      if (name === PREFIX + "_ga" || name === PREFIX + "_ga_" + id.slice(2)) {
        document.cookie = name + "=; Max-Age=0; path=/; domain=" + location.hostname;
        document.cookie = name + "=; Max-Age=0; path=/";
      }
    });
  }

  function choose(choice) {
    try { localStorage.setItem(KEY, JSON.stringify({ choice: choice, at: Date.now() })); } catch (e) { /* asked again next time */ }
    if (banner) { banner.remove(); banner = null; }
    if (choice === "yes") start(); else stop();
    showState(choice);
  }

  // The cookies page says what is chosen now.
  function showState(choice) {
    var state = document.querySelector("[data-cookie-state]");
    if (state) state.textContent = choice === "yes" ? T.isYes : choice === "no" ? T.isNo : T.isOpen;
  }

  function button(text, choice) {
    var b = document.createElement("button");
    b.type = "button";
    b.textContent = text;
    b.addEventListener("click", function () { choose(choice); });
    return b;
  }

  function ask() {
    var style = document.createElement("style");
    style.textContent =
      ".cookie-ask{position:fixed;z-index:50;left:12px;right:12px;bottom:12px;max-width:34rem;margin:0 auto;padding:14px 16px;border-radius:12px;" +
      "background:#fffdf8;color:#231f1a;border:1px solid #b9ae9c;box-shadow:0 6px 24px rgba(0,0,0,.18);font:400 15px/1.45 -apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif}" +
      ".cookie-ask p{margin:0 0 10px}.cookie-ask a{color:inherit;font-weight:400;text-decoration:underline}" +
      ".cookie-ask div{display:flex;gap:10px}" +
      ".cookie-ask button{flex:1;min-height:44px;padding:8px 14px;border-radius:8px;border:1px solid #231f1a;background:#231f1a;color:#fffdf8;font:inherit;font-weight:600;cursor:pointer}" +
      ".cookie-ask button:focus-visible,.cookie-ask a:focus-visible{outline:3px solid #2f7fb5;outline-offset:2px}" +
      "@media print{.cookie-ask{display:none}}";
    document.head.appendChild(style);
    banner = document.createElement("section");
    banner.className = "cookie-ask";
    banner.setAttribute("aria-label", T.label);
    var p = document.createElement("p");
    p.textContent = T.text + " ";
    var a = document.createElement("a");
    a.href = T.page;
    a.textContent = T.more;
    p.appendChild(a);
    var row = document.createElement("div");
    row.appendChild(button(T.no, "no"));
    row.appendChild(button(T.yes, "yes"));
    banner.appendChild(p);
    banner.appendChild(row);
    document.body.appendChild(banner);
  }

  // A tap on a store button: the one thing this website is for. Sent only after a yes.
  document.addEventListener("click", function (event) {
    if (!started || window["ga-disable-" + id]) return;
    var link = event.target.closest && event.target.closest("a[href]");
    if (!link) return;
    var store = link.hostname === "apps.apple.com" && link.pathname.indexOf("/app/") !== -1 ? "app_store"
      : link.hostname === "play.google.com" && link.pathname.indexOf("/store/apps/details") === 0 ? "google_play"
      : link.hostname === "ratko.sng.link" ? "smart_link" : null;
    if (!store) return;
    var place = link.closest("footer") ? "footer" : link.closest(".hero") ? "hero" : "page";
    gtag("event", "store_click", { store: store, link_placement: place });
  });

  document.querySelectorAll("[data-cookie-choice]").forEach(function (b) {
    b.hidden = false;
    b.addEventListener("click", function () { choose(b.getAttribute("data-cookie-choice")); });
  });

  var now = read();
  showState(now);
  if (now === "yes") start();
  else if (now === null && !document.querySelector("[data-cookie-choice]")) ask(); // the cookies page has its own buttons
})();
