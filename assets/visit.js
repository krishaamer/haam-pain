(() => {
  "use strict";
  const home = "https://pain.haam.co/";
  const origin = new URL(home).origin;
  const key = "haam-project-analytics-consent";
  const denied = navigator.doNotTrack === "1" || navigator.globalPrivacyControl === true;
  if (denied || location.origin !== origin) return;

  // This opaque-origin frame has no access to the page, its fields or storage.
  if (window.parent !== window) {
    if (location.href !== home + "visit-frame" || window.parent !== window.top) return;
    function receive(event) {
      if (event.source !== parent || event.origin !== origin || event.data !== "allow-home-view") return;
      window.removeEventListener("message", receive);
      const id = "G-2JS9WPRSJB";
      window.dataLayer = [];
      window.gtag = function () { window.dataLayer.push(arguments); };
      gtag("consent", "default", {
        analytics_storage: "granted", ad_storage: "denied",
        ad_user_data: "denied", ad_personalization: "denied"
      });
      gtag("js", new Date());
      gtag("config", id, {
        send_page_view: false, page_location: home, page_title: "HAAM Pain",
        page_referrer: "", client_id: crypto.randomUUID(),
        allow_google_signals: false, allow_ad_personalization_signals: false
      });
      gtag("event", "page_view", { send_to: id });
      const script = document.createElement("script");
      script.async = true;
      script.referrerPolicy = "no-referrer";
      script.src = "https://www.googletagmanager.com/gtag/js?id=" + id;
      document.head.append(script);
    }
    window.addEventListener("message", receive);
    return;
  }

  const preferences = document.getElementById("visit-choice");
  if (!preferences || location.href !== home || !crypto.randomUUID ||
      !("sandbox" in HTMLIFrameElement.prototype)) return;
  const buttons = preferences.querySelectorAll("button");
  const status = preferences.querySelector("[aria-live]");
  let frame;
  let counted = false;
  function refresh() {
    let choice;
    try { choice = localStorage.getItem(key); } catch { choice = null; }
    const active = location.href === home && choice === "granted";
    preferences.hidden = location.href !== home;
    for (const button of buttons) button.setAttribute("aria-pressed", String(button.value === choice));
    status.textContent = active ? "On" : "Off";
    if (!active && frame) {
      frame.remove();
      frame = null;
    }
    if (!active || frame || counted) return;
    const isolated = document.createElement("iframe");
    isolated.hidden = true;
    isolated.title = "Optional homepage analytics";
    isolated.referrerPolicy = "no-referrer";
    isolated.sandbox = "allow-scripts";
    isolated.src = "/visit-frame";
    isolated.addEventListener("load", () => {
      if (frame !== isolated || location.href !== home || counted) return;
      try { if (localStorage.getItem(key) !== "granted") return; } catch { return; }
      counted = true;
      // The recipient is sandboxed. Only a fixed, non-identifying command is sent.
      isolated.contentWindow.postMessage("allow-home-view", "*");
    }, { once: true });
    frame = isolated;
    document.body.append(isolated);
  }
  for (const button of buttons) {
    button.addEventListener("click", () => {
      try { localStorage.setItem(key, button.value); } catch {
        frame?.remove();
        frame = null;
        status.textContent = "Off. Could not save your preference.";
        return;
      }
      refresh();
    });
  }
  for (const event of ["storage", "popstate", "hashchange", "pageshow"]) window.addEventListener(event, refresh);
  refresh();
})();
