/* giallpro by lologiambo — frontend SPA */
(function () {
  "use strict";

  var STORE_KEY = "giallpro.state.v1";
  var LAST_USER_KEY = "giallpro.cloud.lastUser.v1";
  var API_BASE_KEY = "giallpro.api.base.v1";
  var UI_VERSION_KEY = "giallpro.ui.version.v1";

  function readApiBase() {
    try {
      var fromUrl = new URLSearchParams(location.search).get("api");
      if (fromUrl) {
        var clean = fromUrl.replace(/\/+$/, "");
        localStorage.setItem(API_BASE_KEY, clean);
        return clean;
      }
      return localStorage.getItem(API_BASE_KEY) || "";
    } catch (e) {
      return "";
    }
  }

  function apiPath(path) {
    return (appConfig.apiBase || "") + path;
  }

  var ICON = {
    chat: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none"><path d="M5 5h14v10H9l-4 4V5z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg>',
    plus: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    search: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none"><circle cx="11" cy="11" r="6.5" stroke="currentColor" stroke-width="1.7"/><path d="M20 20l-3.5-3.5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
    artifacts: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none"><rect x="4" y="4" width="16" height="16" rx="3" stroke="currentColor" stroke-width="1.7"/><path d="M8 9h8M8 13h8M8 17h5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
    routines: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none"><circle cx="12" cy="12" r="8" stroke="currentColor" stroke-width="1.7"/><path d="M12 8v4l3 2" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    radar: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none"><circle cx="12" cy="12" r="8" stroke="currentColor" stroke-width="1.7"/><circle cx="12" cy="12" r="4" stroke="currentColor" stroke-width="1.5"/><path d="M12 12l5-3" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
    connect: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none"><path d="M9 3v5M15 3v5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><path d="M6 8h12v3a6 6 0 01-12 0V8z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M12 17v4" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
    user: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none"><circle cx="12" cy="8.5" r="3.5" stroke="currentColor" stroke-width="1.7"/><path d="M5 20c0-3.5 3-6 7-6s7 2.5 7 6" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
    trash: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none"><path d="M5 7h14M10 7V5h4v2M8 7l1 12h6l1-12" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    copy: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none"><rect x="9" y="9" width="10" height="10" rx="2" stroke="currentColor" stroke-width="1.6"/><path d="M5 15V7a2 2 0 012-2h8" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
    save: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none"><path d="M6 4h9l3 3v13H6z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M9 4v5h6" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>',
    play: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none"><path d="M8 5l11 7-11 7V5z" fill="currentColor"/></svg>',
    send: '<svg viewBox="0 0 24 24" width="19" height="19" fill="none"><path d="M4 12l16-7-7 16-2.5-6.5L4 12z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg>',
    mic: '<svg viewBox="0 0 24 24" width="19" height="19" fill="none"><rect x="9" y="3" width="6" height="11" rx="3" stroke="currentColor" stroke-width="1.7"/><path d="M5 11a7 7 0 0014 0M12 18v3" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
    clip: '<svg viewBox="0 0 24 24" width="19" height="19" fill="none"><path d="M8 12.5l6.5-6.5a3 3 0 014.2 4.2l-8 8a5 5 0 01-7.1-7.1l7-7" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    spark: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none"><path d="M12 3l2.2 5.8L20 11l-5.8 2.2L12 19l-2.2-5.8L4 11l5.8-2.2L12 3z" fill="currentColor"/></svg>',
    whatsapp: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none"><path d="M4 20l1.3-4A8 8 0 1112 20a8 8 0 01-4-1L4 20z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M9 9c0 3 2 5 5 5l1-2-2-1-1 1c-1-.5-2-1.5-2.5-2.5l1-1-1-2-1.5 1z" fill="currentColor"/></svg>',
    mail: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none"><rect x="3" y="5" width="18" height="14" rx="2.5" stroke="currentColor" stroke-width="1.6"/><path d="M4 7l8 6 8-6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    calendar: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none"><rect x="4" y="5" width="16" height="16" rx="2.5" stroke="currentColor" stroke-width="1.6"/><path d="M4 9h16M8 3v4M16 3v4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
    drive: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none"><path d="M9 4h6l5 9-3 5H7l-3-5 5-9z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>',
    contacts: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none"><circle cx="12" cy="9" r="3.4" stroke="currentColor" stroke-width="1.6"/><path d="M6 20c0-3.3 2.7-6 6-6s6 2.7 6 6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
    google: '<svg viewBox="0 0 48 48" width="18" height="18" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.6 6.1 29.6 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.3-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.6 6.1 29.6 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 10-2 13.6-5.2l-6.3-5.3C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.3-2.3 4.3-4.2 5.7l6.3 5.3C40.9 35.9 44 30.5 44 24c0-1.3-.1-2.3-.4-3.5z"/></svg>',
    download: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none"><path d="M12 4v11m0 0l-4-4m4 4l4-4" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><path d="M5 19h14" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
    refresh: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none"><path d="M20 12a8 8 0 10-2.3 5.7M20 5v4h-4" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    close: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    install: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none"><path d="M12 4v10m0 0l-3.5-3.5M12 14l3.5-3.5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><path d="M5 15v3a2 2 0 002 2h10a2 2 0 002-2v-3" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
    check: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none"><path d="M5 12.5l4.5 4.5L19 7" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    chevronDown: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none"><path d="M6 9l6 6 6-6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };

  var NAV = [
    { id: "chat", label: "Nueva conversación", icon: "plus" },
    { id: "search", label: "Buscar", icon: "search" },
    { id: "artifacts", label: "Artefactos", icon: "artifacts" },
    { id: "routines", label: "Rutinas", icon: "routines" },
    { id: "radar", label: "Radar", icon: "radar" },
    { id: "connect", label: "Conectar", icon: "connect" }
  ];

  var CONNECTORS = [
    { id: "whatsapp", name: "WhatsApp", desc: "Resume conversaciones, transcribe audios y programa mensajes.", icon: "whatsapp" },
    { id: "gmail", name: "Gmail", desc: "Lee, resume y redacta respuestas de correo por ti.", icon: "mail" },
    { id: "calendar", name: "Google Calendar", desc: "Crea, mueve y recuerda eventos de tu agenda.", icon: "calendar" },
    { id: "drive", name: "Google Drive", desc: "Busca y resume documentos y PDFs guardados.", icon: "drive" },
    { id: "contacts", name: "Contactos", desc: "Encuentra y organiza la información de tus contactos.", icon: "contacts" }
  ];

  var GOOGLE_TESTS = {
    gmail: {
      url: "https://gmail.googleapis.com/gmail/v1/users/me/profile",
      label: function (d) { return (d.emailAddress || "Gmail") + " · " + (d.messagesTotal || 0) + " mensajes"; }
    },
    calendar: {
      url: "https://www.googleapis.com/calendar/v3/calendars/primary/events?maxResults=3&singleEvents=true&orderBy=startTime&timeMin=" + encodeURIComponent(new Date().toISOString()),
      label: function (d) { return ((d.items || []).length) + " próximos eventos"; }
    },
    drive: {
      url: "https://www.googleapis.com/drive/v3/files?pageSize=3&orderBy=modifiedTime%20desc&fields=files(id,name,mimeType,modifiedTime)",
      label: function (d) {
        var names = (d.files || []).map(function (f) { return f.name; });
        return names.length ? names.join(", ") : "sin archivos recientes";
      }
    },
    contacts: {
      url: "https://people.googleapis.com/v1/people/me/connections?pageSize=3&personFields=names,emailAddresses",
      label: function (d) { return ((d.connections || []).length) + " contactos"; }
    }
  };

  var CHIPS = [
    { text: "Organiza mi día", sub: "Agenda, recordatorios y prioridades", prompt: "Ayúdame a organizar mi día. Pregúntame lo necesario y propón un plan con prioridades y recordatorios." },
    { text: "Resume un texto", sub: "Pega o adjunta el contenido", prompt: "Resume de forma clara el siguiente texto en 5 puntos clave:\n\n" },
    { text: "Escribe un correo", sub: "Tono profesional y breve", prompt: "Escribe un correo profesional y breve. Te doy el contexto: " },
    { text: "Crea una rutina", sub: "Automatiza lo que repites", prompt: "Propón una rutina semanal realista para mejorar mi productividad y bienestar." }
  ];

  var PERSONAS = [
    { id: "general", name: "General", icon: "\u2733", prompt: "" },
    { id: "coach", name: "Coach", icon: "🌱", prompt: "Act\u00faa como un coach personal c\u00e1lido y pr\u00e1ctico. Haz preguntas breves, prop\u00f3n pasos concretos y mant\u00e9n un tono motivador." },
    { id: "code", name: "C\u00f3digo", icon: "💻", prompt: "Act\u00faa como ingeniero de software senior. Da respuestas t\u00e9cnicas precisas, c\u00f3digo completo y explica lo justo. Usa bloques de c\u00f3digo con el lenguaje indicado." },
    { id: "creative", name: "Creativo", icon: "🎨", prompt: "Act\u00faa como director creativo. Prop\u00f3n ideas originales, nombres, esl\u00f3ganes y textos con estilo, evitando clich\u00e9s." },
    { id: "study", name: "Estudio", icon: "📚", prompt: "Act\u00faa como profesor paciente. Explica paso a paso con ejemplos, comprueba la comprensi\u00f3n y resume al final." }
  ];

  var THEMES = [
    { id: "aurora", name: "Aurora", desc: "Claro, azul y limpio", swatch: "linear-gradient(135deg,#4285f4,#9b72f2)", bg: "#f8fafd" },
    { id: "noche", name: "Noche", desc: "Oscuro y dorado", swatch: "linear-gradient(135deg,#f7ce5b,#0b0c0f)", bg: "#0b0c0f" },
    { id: "marfil", name: "Marfil", desc: "Claro y c\u00e1lido", swatch: "linear-gradient(135deg,#b07812,#f6f1e7)", bg: "#f6f1e7" },
    { id: "neon", name: "Ne\u00f3n", desc: "Cian y violeta", swatch: "linear-gradient(135deg,#5ef2ff,#b06bff)", bg: "#070813" }
  ];

  var state = load();
  var cloud = window.GiallproCloud || null;
  var cloudState = { configured: false, ready: false, user: null, status: "local" };
  var appConfig = {
    apiBase: readApiBase(),
    whatsappEnabled: false,
    whatsappNumber: "",
    whatsappAppUrl: location.origin + location.pathname
  };
  var cloudApplying = false;
  var streaming = false;
  var deferredInstall = null;
  var pendingPrefill = "";

  /* ---------- persistence ---------- */
  function blankState() {
    return {
      chats: [], activeChatId: null, artifacts: [], routines: [], radar: [],
      connectors: {}, view: "chat", searchQuery: "", radarTopic: "", persona: "general", theme: "aurora",
      profile: { name: "", tone: "cercano", language: "auto", about: "", instructions: "" }
    };
  }
  function load() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        var base = blankState();
        for (var k in parsed) base[k] = parsed[k];
        return base;
      }
    } catch (e) {}
    return blankState();
  }
  function save() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) {}
    if (cloud && cloudState.user && !cloudApplying) cloud.scheduleSave(state);
  }
  function uid() {
    return (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : "id" + Date.now() + Math.random().toString(16).slice(2);
  }

  /* ---------- cloud / auth ---------- */
  var cloudSyncing = false;

  async function loadAppConfig() {
    try {
      var res = await fetch(apiPath("/api/config"), { cache: "no-store", headers: { Accept: "application/json" } });
      if (!res.ok) return;
      var data = await res.json();
      appConfig.whatsappEnabled = Boolean(data.whatsappEnabled);
      appConfig.whatsappNumber = String(data.whatsappNumber || "");
      appConfig.whatsappAppUrl = String(data.whatsappAppUrl || appConfig.whatsappAppUrl);
      if (state.view === "connect") renderView();
    } catch (e) { /* modo estático: sin backend */ }
  }

  function cloudConfigured() {
    return !!(cloud && cloud.isConfigured && cloud.isConfigured());
  }

  function syncLabel() {
    if (!cloudState.user) return cloudConfigured() ? "Sin cuenta" : "Solo local";
    if (cloudState.status === "syncing") return "Sincronizando…";
    if (cloudState.status === "synced") return "Sincronizado";
    if (cloudState.status === "error") return "Error de sync";
    return "Solo local";
  }

  function updateAccountUI() {
    var btn = $("#accountBtn");
    if (!btn) return;
    var u = cloudState.user;
    btn.classList.toggle("account--cloud", !!u);
    if (u) {
      var meta = u.user_metadata || {};
      var name = meta.full_name || meta.name || meta.email || u.email || "Cuenta";
      var avatar = meta.avatar_url || meta.picture || "";
      btn.innerHTML = (avatar
        ? '<img class="account__avatar" src="' + esc(avatar) + '" alt="" referrerpolicy="no-referrer" />'
        : '<span class="account__dot"></span>') +
        '<span class="account__label">' + esc(name) + "</span>" +
        '<span class="account__sync account__sync--' + esc(cloudState.status) + '" title="' + esc(syncLabel()) + '"></span>';
      btn.title = "Cuenta y nube · " + syncLabel();
    } else {
      btn.innerHTML = '<span class="account__dot account__dot--off"></span><span class="account__label">' +
        (cloudConfigured() ? "Iniciar sesión" : "Configurar cuenta") + "</span>";
      btn.title = cloudConfigured() ? "Iniciar sesión con Google o email" : "Conecta tu proyecto Supabase";
    }
  }

  function updateCloudStatusText() {
    var el = $("#cloudStatusText");
    if (el) el.textContent = syncLabel();
    var badge = $(".sync-badge");
    if (badge) {
      badge.className = "sync-badge sync-badge--" + cloudState.status;
      badge.textContent = syncLabel();
    }
  }

  function cloudSignIn() {
    if (!cloud) { toast("La nube no está disponible."); return; }
    if (!cloudConfigured()) {
      setView("connect");
      toast("Conecta tu proyecto Supabase aquí para activar la cuenta.");
      setTimeout(function () { var f = $("#sbUrl"); if (f) f.focus(); }, 100);
      return;
    }
    toast("Abriendo Google…");
    cloud.signInWithGoogle().then(function (res) {
      if (res && res.error) toast("Google: " + (res.error.message || "no disponible") + ". Prueba con el enlace por email.");
    }).catch(function () { toast("No se pudo iniciar sesión con Google. Prueba con el enlace por email."); });
  }

  async function cloudSyncNow() {
    if (!cloud || !cloudState.user) return;
    try {
      await cloud.syncNow(state);
      toast("Datos sincronizados en la nube.");
    } catch (e) {
      toast("No se pudo sincronizar. Revisa tu conexión.");
    }
  }

  async function testConnectors() {
    if (!cloudState.user || !cloud) {
      toast("Inicia sesión con Google para probar los conectores.");
      return;
    }
    var enabled = CONNECTORS.filter(function (c) {
      return state.connectors[c.id] && GOOGLE_TESTS[c.id];
    });
    if (!enabled.length) {
      toast("Activa al menos un conector de Google (Gmail, Calendar, Drive o Contactos).");
      return;
    }
    var token = "";
    try { token = await cloud.getProviderToken(); } catch (e) {}
    if (!token) {
      toast("Vuelve a iniciar sesión con Google para obtener el token de acceso.");
      return;
    }
    var box = $("#connectorResults");
    if (box) box.innerHTML = '<div class="connector-result">Probando ' + enabled.length + " conectores…</div>";
    var rows = [];
    for (var i = 0; i < enabled.length; i++) {
      var c = enabled[i], test = GOOGLE_TESTS[c.id];
      try {
        var res = await fetch(test.url, { headers: { Authorization: "Bearer " + token } });
        if (!res.ok) throw new Error("HTTP " + res.status);
        var data = await res.json();
        rows.push('<div class="connector-result connector-result--ok">' + ICON.check + " <strong>" + esc(c.name) + ":</strong> " + esc(test.label(data)) + "</div>");
      } catch (e) {
        rows.push('<div class="connector-result connector-result--err"><strong>' + esc(c.name) + ":</strong> " + esc(e.message || "error") + ". Revisa los scopes y la API en Google Cloud.</div>");
      }
    }
    if (box) box.innerHTML = rows.join("");
  }

  async function waApi(path, opts) {
    if (!cloud || !cloud.getAccessToken) throw new Error("La nube no está disponible.");
    var token = await cloud.getAccessToken();
    if (!token) throw new Error("Inicia sesión de nuevo para continuar.");
    var init = Object.assign({ method: "GET", headers: { Accept: "application/json" } }, opts || {});
    init.headers = Object.assign({}, init.headers, { Authorization: "Bearer " + token });
    if (init.body && !init.headers["Content-Type"]) init.headers["Content-Type"] = "application/json";
    var res = await fetch(apiPath(path), init);
    var data = {};
    try { data = await res.json(); } catch (e) {}
    if (!res.ok) throw new Error(data.error || data.detail || ("HTTP " + res.status));
    return data;
  }

  function waRenderStatus(data) {
    var box = $("#waStatus");
    var gen = $("#waGenerate");
    var unl = $("#waUnlink");
    if (!box) return;
    if (data && data.linked) {
      box.innerHTML = '<p class="section-note">WhatsApp vinculado: <strong>' + esc(data.phone || "") + "</strong>" +
        (data.number ? " · " + esc(data.number) : "") + "</p>";
      if (gen) gen.style.display = "none";
      if (unl) unl.style.display = "";
    } else {
      box.innerHTML = '<p class="section-note">Todavía no has vinculado tu WhatsApp.</p>';
      if (gen) gen.style.display = "";
      if (unl) unl.style.display = "none";
    }
  }

  async function refreshWhatsAppStatus() {
    if (!cloudState.user || !appConfig.whatsappEnabled) return;
    var box = $("#waStatus");
    try {
      var data = await waApi("/api/whatsapp/status");
      waRenderStatus(data);
    } catch (e) {
      if (box) box.innerHTML = '<p class="section-note">No se pudo consultar WhatsApp: ' + esc(e.message || "error") + "</p>";
    }
  }

  async function waGenerateCode() {
    var btn = $("#waGenerate");
    if (btn) btn.disabled = true;
    try {
      var data = await waApi("/api/whatsapp/link-code", { method: "POST" });
      if (data.linked) { waRenderStatus(data); return; }
      var box = $("#waCodeBox");
      var digits = String(data.number || "").replace(/\D/g, "");
      var link = data.waLink || (digits ? "https://wa.me/" + digits : "");
      if (box) box.innerHTML = '<div class="wa-code"><div class="wa-code__label">Tu código caduca en 15 minutos</div>' +
        "<strong>" + esc(data.code) + "</strong>" +
        '<div class="card__actions">' +
          (link ? '<a class="btn btn--google" href="' + esc(link) + '" target="_blank" rel="noopener">' + ICON.whatsapp + " Abrir WhatsApp</a>" : "") +
          '<button class="btn btn--ghost" id="waCopy" type="button">' + ICON.copy + " Copiar código</button>" +
        "</div></div>" +
        '<p class="section-note">Envía <code>vincular ' + esc(data.code) + "</code> al número del bot.</p>";
      var cp = $("#waCopy");
      if (cp) cp.addEventListener("click", function () { copyText("vincular " + data.code); });
    } catch (e) {
      toast(e.message || "No se pudo generar el código.");
    } finally {
      if (btn) btn.disabled = false;
    }
  }

  async function waUnlinkAccount() {
    if (!confirm("¿Desvincular este WhatsApp de tu cuenta?")) return;
    try {
      await waApi("/api/whatsapp/unlink", { method: "POST" });
      toast("WhatsApp desvinculado.");
      var box = $("#waCodeBox"); if (box) box.innerHTML = "";
      await refreshWhatsAppStatus();
    } catch (e) {
      toast(e.message || "No se pudo desvincular.");
    }
  }

  async function cloudLogout() {
    if (!cloud) return;
    try { await cloud.signOut(); } catch (e) {}
    cloudState.user = null;
    cloudState.status = "local";
    state = blankState();
    try { localStorage.removeItem(STORE_KEY); } catch (e) {}
    renderAll();
  }

  function mergeCloud(remote) {
    if (!remote || typeof remote !== "object") return;
    var chatMap = {};
    (remote.chats || []).forEach(function (c) { if (c && c.id) chatMap[c.id] = c; });
    (state.chats || []).forEach(function (c) {
      if (!c || !c.id) return;
      var r = chatMap[c.id];
      if (!r) { chatMap[c.id] = c; return; }
      var lc = (c.messages || []).length;
      var rc = (r.messages || []).length;
      if (lc > rc) { chatMap[c.id] = c; return; }
      if (lc < rc) return;
      var lt = ((c.messages || [])[lc - 1] || {}).ts || c.createdAt || 0;
      var rt = ((r.messages || [])[rc - 1] || {}).ts || r.createdAt || 0;
      if (lt > rt) chatMap[c.id] = c;
    });
    state.chats = Object.keys(chatMap).map(function (k) { return chatMap[k]; })
      .sort(function (a, b) { return (b.createdAt || 0) - (a.createdAt || 0); });

    ["artifacts", "routines", "radar"].forEach(function (key) {
      var map = {};
      (remote[key] || []).forEach(function (x) { if (x && x.id) map[x.id] = x; });
      (state[key] || []).forEach(function (x) { if (x && x.id && !map[x.id]) map[x.id] = x; });
      state[key] = Object.keys(map).map(function (k) { return map[k]; })
        .sort(function (a, b) { return (b.ts || 0) - (a.ts || 0); });
    });

    state.connectors = Object.assign({}, state.connectors || {}, remote.connectors || {});
    if (remote.persona) state.persona = remote.persona;
    if (remote.profile) state.profile = Object.assign({}, state.profile || {}, remote.profile);
    if (remote.theme && THEMES.some(function (t) { return t.id === remote.theme; })) state.theme = remote.theme;

    var known = {};
    state.chats.forEach(function (c) { known[c.id] = true; });
    if (!state.activeChatId || !known[state.activeChatId]) {
      state.activeChatId = state.chats.length ? state.chats[0].id : null;
    }
  }

  async function onSignedIn(initial) {
    if (!cloud || cloudSyncing) return;
    cloudState.user = cloud.getUser();
    if (!cloudState.user) return;
    var lastUser = "";
    try { lastUser = localStorage.getItem(LAST_USER_KEY) || ""; } catch (e) {}
    if (lastUser && lastUser !== cloudState.user.id) {
      state = blankState();
      try { localStorage.removeItem(STORE_KEY); } catch (e) {}
    } else if (!lastUser && (state.chats || []).length) {
      var uploadLocal = window.confirm("Este navegador tiene conversaciones locales. ¿Quieres subirlas a tu cuenta? Cancelar empieza con la nube de tu cuenta.");
      if (!uploadLocal) {
        state = blankState();
        try { localStorage.removeItem(STORE_KEY); } catch (e) {}
      }
    }
    try { localStorage.setItem(LAST_USER_KEY, cloudState.user.id); } catch (e) {}
    cloudSyncing = true;
    cloudState.status = "syncing";
    updateAccountUI();
    try {
      var remote = await cloud.loadState();
      cloudApplying = true;
      mergeCloud(remote);
      cloudApplying = false;
      save();
      renderAll();
      await cloud.syncNow(state);
      cloudState.status = "synced";
      updateAccountUI();
      if (location.search || location.hash) history.replaceState(null, "", location.pathname);
      toast(initial ? "Sesión iniciada. Tus chats ya están en la nube." : "Datos sincronizados.");
    } catch (e) {
      cloudApplying = false;
      cloudState.status = "error";
      updateAccountUI();
      toast("No se pudo cargar la nube. Sigues en local.");
    } finally {
      cloudSyncing = false;
    }
  }

  function handleCloudEvent(evt) {
    if (!evt) return;
    if (evt.type === "unconfigured") {
      cloudState.configured = false;
      cloudState.ready = false;
      updateAccountUI();
      if (state.view === "connect") renderView();
    } else if (evt.type === "ready") {
      cloudState.configured = true;
      cloudState.ready = true;
      cloudState.user = evt.user || null;
      updateAccountUI();
      if (cloudState.user) onSignedIn(true);
      if (state.view === "connect") renderView();
    } else if (evt.type === "signed-in") {
      cloudState.user = evt.user || (cloud && cloud.getUser());
      onSignedIn(false);
    } else if (evt.type === "signed-out") {
      cloudState.user = null;
      cloudState.status = "local";
      state = blankState();
      try { localStorage.removeItem(STORE_KEY); } catch (e) {}
      updateAccountUI();
      renderAll();
      toast("Sesión cerrada. Los datos de tu cuenta se han quitado de este navegador.");
    } else if (evt.type === "saving") {
      cloudState.status = "syncing";
      updateAccountUI();
      updateCloudStatusText();
    } else if (evt.type === "saved") {
      cloudState.status = "synced";
      updateAccountUI();
      updateCloudStatusText();
    } else if (evt.type === "error") {
      cloudState.status = "error";
      updateAccountUI();
      updateCloudStatusText();
      toast("No se pudo guardar en la nube.");
    } else if (evt.type === "auth") {
      cloudState.user = evt.user || null;
      updateAccountUI();
    }
  }

  function accountCardHtml() {
    var cfg = (cloud && cloud.getConfig) ? cloud.getConfig() : {};
    var redirect = location.origin + location.pathname;
    if (!cloudConfigured()) {
      return '<div class="card account-card">' +
        '<div class="card__top"><div class="card__icon">' + ICON.google + "</div>" +
        '<div class="card__grow"><div class="card__title">Cuenta y nube</div>' +
        '<div class="card__meta">Conecta tu proyecto Supabase</div></div></div>' +
        '<p class="section-note">Pega la URL y la anon key de tu proyecto para activar Google, el acceso por email y la sincronización. La anon key es pública; la seguridad la dan las políticas RLS.</p>' +
        '<div class="cloud-form">' +
          '<label class="cloud-field"><span>URL del proyecto</span><input class="input" id="sbUrl" type="url" placeholder="https://tuproyecto.supabase.co" autocomplete="off" spellcheck="false" /></label>' +
          '<label class="cloud-field"><span>Anon public key</span><input class="input" id="sbKey" type="text" placeholder="eyJhbGciOiJIUzI1NiIs..." autocomplete="off" spellcheck="false" /></label>' +
          '<div class="card__actions"><button class="btn btn--google" id="sbSave" type="button">' + ICON.connect + " Guardar y activar</button>" +
          (cfg.source === "local" ? '<button class="btn btn--ghost" id="sbForget" type="button">Quitar configuración</button>' : "") +
          "</div>" +
        "</div>" +
        '<p class="cloud-error" id="sbError" role="alert"></p>' +
        '<details class="cloud-help"><summary>Cómo activar Google en 3 pasos</summary><ol>' +
          "<li>Crea un proyecto gratis en supabase.com y ejecuta <code>supabase/schema.sql</code> en el SQL Editor.</li>" +
          "<li>En Authentication → Providers activa Google con tu Client ID y Secret.</li>" +
          "<li>En Authentication → URL Configuration añade <code>" + esc(redirect) + "</code> como Redirect URL.</li>" +
        "</ol></details>" +
        '<p class="section-note">Sin cuenta, los conectores y los chats siguen funcionando en este navegador.</p>' +
        "</div>";
    }
    var u = cloudState.user;
    if (!u) {
      return '<div class="card account-card">' +
        '<div class="card__top"><div class="card__icon">' + ICON.google + "</div>" +
        '<div class="card__grow"><div class="card__title">Cuenta y nube</div>' +
        '<div class="card__meta">Supabase conectado · ' + (cfg.source === "local" ? "este navegador" : "servidor") + "</div></div></div>" +
        '<p class="section-note">Entra para sincronizar conversaciones, artefactos, rutinas y radar. Sin cuenta todo sigue funcionando en local.</p>' +
        '<div class="card__actions"><button class="btn btn--google" id="googleLogin" type="button">' + ICON.google + " Continuar con Google</button>" +
        (cfg.source === "local" ? '<button class="btn btn--ghost" id="sbForget" type="button">Cambiar configuración</button>' : "") + "</div>" +
        '<div class="cloud-email"><input class="input" id="emailInput" type="email" placeholder="tu@correo.com" autocomplete="email" /><button class="btn" id="emailLogin" type="button">Enviar enlace</button></div>' +
        '<p class="section-note">Si Google no está activo en Supabase, entra con un enlace mágico por email. Revisa también la carpeta de spam.</p>' +
        "</div>";
    }
    var meta = u.user_metadata || {};
    var name = meta.full_name || meta.name || "Tu cuenta";
    var avatar = meta.avatar_url || meta.picture || "";
    return '<div class="card account-card">' +
      '<div class="card__top">' +
        (avatar ? '<img class="account-card__avatar" src="' + esc(avatar) + '" alt="" referrerpolicy="no-referrer" />' : '<div class="card__icon">' + ICON.user + "</div>") +
        '<div class="card__grow"><div class="card__title">' + esc(name) + '</div><div class="card__meta">' + esc(u.email || "") + "</div></div>" +
        '<span class="sync-badge sync-badge--' + esc(cloudState.status) + '">' + esc(syncLabel()) + "</span>" +
      "</div>" +
      '<p class="section-note">Tus conversaciones se guardan en Supabase y solo tú puedes leerlas (RLS). <span id="cloudStatusText">' + esc(syncLabel()) + "</span></p>" +
      '<div class="card__actions"><button class="btn" id="syncNow" type="button">' + ICON.refresh + " Sincronizar ahora</button>" +
      '<button class="btn btn--ghost" id="cloudLogout" type="button">Cerrar sesión</button></div>' +
      "</div>";
  }

  function whatsappCardHtml() {
    var loggedIn = !!cloudState.user;
    var enabled = !!appConfig.whatsappEnabled;
    var number = appConfig.whatsappNumber ? esc(appConfig.whatsappNumber) : "";
    var body;
    if (!loggedIn) {
      body = '<p class="section-note">Instala giallpro, inicia sesión y vincula tu número. Después podrás escribirle a giallpro por WhatsApp.</p>' +
        '<div class="card__actions"><button class="btn" id="waLogin" type="button">' + ICON.user + " Iniciar sesión</button>" +
        '<button class="btn btn--ghost" id="waInstall" type="button">' + ICON.install + " Instalar app</button></div>";
    } else if (!enabled) {
      body = '<p class="section-note">El bot de WhatsApp todavía no está configurado en el servidor. La app y los conectores siguen funcionando.</p>' +
        '<details class="cloud-help"><summary>Cómo activarlo con Meta</summary><ol>' +
          "<li>Despliega este repo en un backend con HTTPS (Render, Railway, Fly o VPS).</li>" +
          "<li>Añade <code>WHATSAPP_TOKEN</code>, <code>WHATSAPP_PHONE_NUMBER_ID</code>, <code>WHATSAPP_APP_SECRET</code>, <code>WHATSAPP_VERIFY_TOKEN</code> y <code>SUPABASE_SERVICE_ROLE_KEY</code>.</li>" +
          "<li>Configura el webhook en Meta: <code>/api/whatsapp/webhook</code>.</li>" +
        "</ol></details>";
    } else {
      body = '<div id="waStatus"><p class="section-note">Comprobando vinculación…</p></div>' +
        '<div class="card__actions"><button class="btn btn--primary" id="waGenerate" type="button">' + ICON.whatsapp + " Generar código</button>" +
        '<button class="btn btn--ghost" id="waUnlink" type="button" style="display:none">Desvincular</button></div>' +
        '<div id="waCodeBox"></div>' +
        '<ol class="wa-steps">' +
          "<li>Instala giallpro en tu móvil.</li>" +
          "<li>Inicia sesión y pulsa <strong>Generar código</strong>.</li>" +
          "<li>Abre WhatsApp y envía <code>vincular TUCODIGO</code>" + (number ? " al " + number : " al número de giallpro") + ".</li>" +
          "<li>Cuando quieras, escribe <code>@giallpro ...</code>.</li>" +
        "</ol>" +
        '<p class="section-note">La API oficial de WhatsApp solo permite conversaciones directas con el número del bot; no puede leer grupos ni menciones dentro de grupos.</p>';
    }
    return '<div class="card wa-card"><div class="card__top"><div class="card__icon">' + ICON.whatsapp + "</div>" +
      '<div class="card__grow"><div class="card__title">WhatsApp</div>' +
      '<div class="card__meta">Tu giallpro, también en WhatsApp</div></div></div>' + body + "</div>";
  }

  function profileCardHtml() {
    var p = state.profile || {};
    var tones = Object.keys(PROFILE_TONE_LABELS).map(function (k) {
      return '<option value="' + k + '"' + (k === (p.tone || "cercano") ? " selected" : "") + ">" + esc(PROFILE_TONE_LABELS[k]) + "</option>";
    }).join("");
    var langs = Object.keys(PROFILE_LANG_LABELS).map(function (k) {
      return '<option value="' + k + '"' + (k === (p.language || "auto") ? " selected" : "") + ">" + esc(PROFILE_LANG_LABELS[k]) + "</option>";
    }).join("");
    return '<div class="card profile-card">' +
      '<div class="card__top"><div class="card__icon">' + ICON.user + "</div>" +
      '<div class="card__grow"><div class="card__title">Tu giallpro</div>' +
      '<div class="card__meta">Personaliza cómo te habla y qué sabe de ti</div></div></div>' +
      '<div class="profile-grid">' +
        '<label class="cloud-field"><span>¿Cómo te llamas?</span><input class="input" id="pfName" maxlength="80" placeholder="Tu nombre" value="' + esc(p.name || "") + '" /></label>' +
        '<label class="cloud-field"><span>Tono</span><select class="select" id="pfTone">' + tones + "</select></label>" +
        '<label class="cloud-field"><span>Idioma</span><select class="select" id="pfLang">' + langs + "</select></label>" +
      "</div>" +
      '<label class="cloud-field"><span>Sobre ti (opcional)</span><textarea class="textarea" id="pfAbout" rows="3" maxlength="1000" placeholder="Ej: trabajo en marketing, tengo dos hijos, prefiero respuestas cortas...">' + esc(p.about || "") + "</textarea></label>" +
      '<label class="cloud-field"><span>Instrucciones para tu asistente (opcional)</span><textarea class="textarea" id="pfInstructions" rows="3" maxlength="2000" placeholder="Ej: no me des rodeos, propón pasos concretos, ayúdame a planificar la semana...">' + esc(p.instructions || "") + "</textarea></label>" +
      '<div class="card__actions"><button class="btn btn--primary" id="pfSave" type="button">' + ICON.save + " Guardar perfil</button></div>" +
      '<p class="section-note">Solo tú puedes ver este perfil. Se guarda en este navegador y, con sesión, en tu fila de Supabase con RLS.</p>' +
      "</div>";
  }

  function appearanceCardHtml() {
    return '<div class="card appearance-card"><div class="card__top"><div class="card__icon">' + ICON.spark + "</div>" +
      '<div class="card__grow"><div class="card__title">Apariencia</div><div class="card__meta">Elige el estilo visual de giallpro</div></div></div>' +
      '<div class="theme-options">' + THEMES.map(function (t) {
        return '<button class="theme-option' + (t.id === state.theme ? " is-active" : "") + '" data-theme-set="' + t.id + '" type="button">' +
          '<span class="theme-option__swatch" style="background:' + t.swatch + '"></span>' +
          '<span class="theme-option__name">' + esc(t.name) + "</span>" +
          '<span class="theme-option__desc">' + esc(t.desc) + "</span></button>";
      }).join("") + "</div></div>";
  }

  /* ---------- helpers ---------- */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function toast(msg) {
    var t = $("#toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { t.classList.remove("show"); }, 2600);
  }
  function fmtTime(ts) {
    try {
      return new Date(ts).toLocaleString("es", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
    } catch (e) { return ""; }
  }
  function scrollToBottom(node) {
    if (node) requestAnimationFrame(function () { node.scrollTop = node.scrollHeight; });
  }
  function getActiveChat() {
    if (!state.activeChatId) return null;
    for (var i = 0; i < state.chats.length; i++) if (state.chats[i].id === state.activeChatId) return state.chats[i];
    return null;
  }
  function createChat() {
    var chat = { id: uid(), title: "", messages: [], createdAt: Date.now() };
    state.chats.unshift(chat);
    state.activeChatId = chat.id;
    return chat;
  }

  function personaById(id) {
    for (var i = 0; i < PERSONAS.length; i++) if (PERSONAS[i].id === id) return PERSONAS[i];
    return null;
  }
  function currentPersona() { return personaById(state.persona) || PERSONAS[0]; }

  var PROFILE_TONES = {
    cercano: "cercano y cálido",
    profesional: "profesional y claro",
    directo: "directo y breve",
    divertido: "divertido y desenfadado"
  };
  var PROFILE_TONE_LABELS = {
    cercano: "Cercano y cálido",
    profesional: "Profesional y claro",
    directo: "Directo y breve",
    divertido: "Divertido y desenfadado"
  };
  var PROFILE_LANGS = {
    auto: "el idioma del usuario",
    es: "español",
    en: "inglés",
    fr: "francés",
    de: "alemán",
    it: "italiano",
    pt: "portugués"
  };
  var PROFILE_LANG_LABELS = {
    auto: "Automático",
    es: "Español",
    en: "English",
    fr: "Français",
    de: "Deutsch",
    it: "Italiano",
    pt: "Português"
  };

  function profilePrompt() {
    var p = state.profile || {};
    var bits = [];
    if (p.name) bits.push("El usuario se llama " + p.name + ". Trátalo por su nombre cuando sea natural.");
    if (p.tone && PROFILE_TONES[p.tone]) bits.push("Usa un tono " + PROFILE_TONES[p.tone] + ".");
    if (p.language && p.language !== "auto") bits.push("Responde siempre en " + PROFILE_LANGS[p.language] + ", salvo que el usuario pida otro idioma.");
    if (p.about) bits.push("Contexto que el usuario comparte sobre sí mismo: " + p.about);
    if (p.instructions) bits.push("Instrucciones personales del usuario: " + p.instructions);
    return bits.join("\n").slice(0, 3000);
  }
  function personaName(id) { var p = personaById(id); return p ? p.name : ""; }

  function safeName(s) {
    return String(s || "giallpro").toLowerCase().replace(/[^a-z0-9\u00e1\u00e9\u00ed\u00f3\u00fa\u00f1]+/gi, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "giallpro";
  }
  function dateStamp() {
    var d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }
  function download(filename, content, mime) {
    try {
      var blob = new Blob([content], { type: mime || "text/plain;charset=utf-8" });
      var url = URL.createObjectURL(blob);
      var a = document.createElement("a");
      a.href = url; a.download = filename;
      document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 800);
    } catch (e) { toast("No se pudo descargar"); }
  }
  function highlight(text, q) {
    var safe = esc(text);
    if (!q) return safe;
    try {
      var pattern = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      return safe.replace(new RegExp("(" + pattern + ")", "ig"), "<mark>$1</mark>");
    } catch (e) { return safe; }
  }
  function chatMarkdown(chat) {
    var out = ["# " + (chat.title || "Conversaci\u00f3n giallpro"), "", "_Exportado el " + new Date().toLocaleString("es") + " \u00b7 giallpro by lologiambo_", ""];
    chat.messages.forEach(function (m) {
      out.push("## " + (m.role === "user" ? "T\u00fa" : "giallpro"));
      out.push("");
      out.push(m.content);
      out.push("");
    });
    return out.join("\n");
  }
  function exportChat() {
    var chat = getActiveChat();
    if (!chat || !chat.messages.length) { toast("Abre una conversaci\u00f3n con mensajes para descargarla."); return; }
    download("giallpro-" + safeName(chat.title || "conversacion") + ".md", chatMarkdown(chat), "text/markdown;charset=utf-8");
    toast("Conversaci\u00f3n descargada");
  }
  function downloadMessage(msg, i) {
    var chat = getActiveChat();
    var base = safeName((chat && chat.title) || "giallpro") + "-" + (i + 1);
    download("giallpro-" + base + ".md", msg.content, "text/markdown;charset=utf-8");
    toast("Respuesta descargada");
  }
  function exportArtifacts() {
    if (!state.artifacts.length) { toast("No hay artefactos para exportar."); return; }
    download("giallpro-artefactos-" + dateStamp() + ".json", JSON.stringify(state.artifacts, null, 2), "application/json");
    toast("Artefactos exportados");
  }
  function downloadArtifact(id) {
    var a = state.artifacts.filter(function (x) { return x.id === id; })[0];
    if (!a) return;
    download("giallpro-" + safeName(a.title) + ".md", a.content, "text/markdown;charset=utf-8");
    toast("Artefacto descargado");
  }
  function exportData() {
    var copy = JSON.parse(JSON.stringify(state));
    delete copy._radarScanning;
    download("giallpro-datos-" + dateStamp() + ".json", JSON.stringify(copy, null, 2), "application/json");
    toast("Datos exportados");
  }
  function clearData() {
    if (!window.confirm("\u00bfBorrar todas tus conversaciones, artefactos, rutinas y radar de este navegador? Esta acci\u00f3n no se puede deshacer.")) return;
    localStorage.removeItem(STORE_KEY);
    state = blankState();
    renderAll();
    toast("Datos borrados");
  }
  function installApp() {
    if (deferredInstall) {
      deferredInstall.prompt();
      deferredInstall.userChoice.then(function () { deferredInstall = null; updateInstallUI(); }).catch(function () {});
      return;
    }
    if (/iPhone|iPad|iPod/i.test(navigator.userAgent)) toast("En iPhone/iPad: toca Compartir y luego A\u00f1adir a pantalla de inicio.");
    else toast("Abre el men\u00fa del navegador y elige Instalar aplicaci\u00f3n o A\u00f1adir a pantalla de inicio.");
  }
  function updateInstallUI() {
    var top = $("#installTop");
    if (top) top.hidden = !deferredInstall;
  }
  function renderPersonaOptions() {
    var sel = $("#personaSel");
    if (!sel) return;
    sel.innerHTML = PERSONAS.map(function (p) {
      return '<option value="' + p.id + '"' + (p.id === state.persona ? " selected" : "") + ">" + p.name + "</option>";
    }).join("");
    sel.value = state.persona;
  }
  function themeById(id) {
    for (var i = 0; i < THEMES.length; i++) if (THEMES[i].id === id) return THEMES[i];
    return THEMES[0];
  }
  function applyTheme() {
    var t = themeById(state.theme);
    document.documentElement.setAttribute("data-theme", t.id);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", t.bg);
    var scheme = document.querySelector('meta[name="color-scheme"]');
    if (scheme) scheme.setAttribute("content", (t.id === "marfil" || t.id === "aurora") ? "light" : "dark");
  }
  function renderThemePicker() {
    var host = $("#themePicker");
    if (!host) return;
    host.innerHTML = THEMES.map(function (t) {
      return '<button class="theme-picker__btn' + (t.id === state.theme ? " is-active" : "") + '" data-theme-set="' + t.id + '" type="button" title="' + esc(t.desc) + '">' +
        '<span class="theme-picker__swatch" style="background:' + t.swatch + '"></span>' + esc(t.name) + "</button>";
    }).join("");
  }
  function setTheme(id) {
    var t = themeById(id);
    state.theme = t.id;
    save();
    applyTheme();
    renderThemePicker();
    if (state.view === "connect") renderView();
    toast("Tema: " + t.name);
  }
  function bindScrollDown() {
    var sc = $("#chatScroll"), btn = $("#scrollDownBtn");
    if (!sc || !btn) return;
    var update = function () {
      var nearBottom = sc.scrollHeight - sc.scrollTop - sc.clientHeight < 140;
      btn.classList.toggle("show", !nearBottom);
    };
    sc.addEventListener("scroll", update);
    btn.addEventListener("click", function () { scrollToBottom(sc); btn.classList.remove("show"); });
    update();
  }
  function registerServiceWorker() {
    if (!("serviceWorker" in navigator)) return;
    if (!(location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1")) return;
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("/giallpro/sw.js").catch(function () {});
    });
  }
  function handleShortcutParams() {
    try {
      var params = new URLSearchParams(location.search);
      // No limpiar la URL mientras Supabase procesa el callback de Google.
      if (params.get("code") || params.get("error") || /access_token|refresh_token|error_description/.test(location.hash)) return;
      var persona = params.get("persona");
      if (persona && personaById(persona)) { state.persona = persona; save(); renderPersonaOptions(); }
      var view = params.get("view");
      var q = params.get("q");
      if (q) { state.searchQuery = q; save(); }
      if (params.get("new") === "1") newChat();
      else if (view && ["chat", "search", "artifacts", "routines", "radar", "connect"].indexOf(view) >= 0) setView(view);
      if (params.toString()) history.replaceState(null, "", location.pathname);
    } catch (e) {}
  }

  /* ---------- markdown (small, safe renderer) ---------- */
  function renderMarkdown(src) {
    if (!src) return "";
    var codeBlocks = [];
    var text = src.replace(/```(\w*)\n?([\s\S]*?)```/g, function (m, lang, code) {
      var i = codeBlocks.length;
      var langLabel = lang ? esc(lang) : "código";
      codeBlocks.push('<div class="codeblock"><div class="codeblock__bar"><span>' + langLabel + '</span><button class="codeblock__copy" type="button">Copiar</button></div><pre><code>' + esc(code.replace(/\n$/, "")) + "</code></pre></div>");
      return "\u0000CB" + i + "\u0000";
    });
    text = esc(text);
    text = text.replace(/`([^`]+)`/g, function (m, c) { return "<code>" + c + "</code>"; });
    text = text.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    text = text.replace(/(^|[^*])\*([^*\n]+)\*/g, "$1<em>$2</em>");
    text = text.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');

    var lines = text.split("\n");
    var html = "", listType = null, para = [];
    function flushPara() { if (para.length) { html += "<p>" + para.join("<br>") + "</p>"; para = []; } }
    function closeList() { if (listType) { html += listType === "ul" ? "</ul>" : "</ol>"; listType = null; } }

    for (var li = 0; li < lines.length; li++) {
      var line = lines[li], m;
      var cb = line.match(/^\u0000CB(\d+)\u0000$/);
      if (cb) { flushPara(); closeList(); html += codeBlocks[+cb[1]]; continue; }
      if ((m = line.match(/^### (.*)$/))) { flushPara(); closeList(); html += "<h3>" + m[1] + "</h3>"; continue; }
      if ((m = line.match(/^## (.*)$/))) { flushPara(); closeList(); html += "<h2>" + m[1] + "</h2>"; continue; }
      if ((m = line.match(/^# (.*)$/))) { flushPara(); closeList(); html += "<h1>" + m[1] + "</h1>"; continue; }
      if ((m = line.match(/^&gt;\s?(.*)$/))) { flushPara(); closeList(); html += "<blockquote>" + m[1] + "</blockquote>"; continue; }
      if ((m = line.match(/^\s*[-*]\s+(.*)$/))) { flushPara(); if (listType !== "ul") { closeList(); html += "<ul>"; listType = "ul"; } html += "<li>" + m[1] + "</li>"; continue; }
      if ((m = line.match(/^\s*\d+\.\s+(.*)$/))) { flushPara(); if (listType !== "ol") { closeList(); html += "<ol>"; listType = "ol"; } html += "<li>" + m[1] + "</li>"; continue; }
      if (/^\s*(---+|\*\*\*+)\s*$/.test(line)) { flushPara(); closeList(); html += "<hr>"; continue; }
      if (line.trim() === "") { flushPara(); closeList(); continue; }
      para.push(line);
    }
    flushPara(); closeList();
    return '<div class="md">' + html.replace(/\u0000CB(\d+)\u0000/g, function (m, i) { return codeBlocks[+i]; }) + "</div>";
  }

  /* ---------- sidebar ---------- */
  function renderNav() {
    var nav = $("#nav");
    nav.innerHTML = NAV.map(function (item) {
      var active = state.view === item.id;
      return '<button class="nav__item' + (active ? " is-active" : "") + '" data-nav="' + item.id + '" type="button">' +
        ICON[item.icon] + "<span>" + item.label + "</span></button>";
    }).join("");
  }

  function renderHistory() {
    var box = $("#history");
    var chats = state.chats.filter(function (c) { return c.messages && c.messages.length; });
    if (!chats.length) {
      box.innerHTML = '<div class="history__label">Recientes</div><div class="history__empty">Tus conversaciones aparecerán aquí. Todo se guarda solo en este navegador.</div>';
      return;
    }
    var html = '<div class="history__label">Recientes</div>';
    chats.forEach(function (c) {
      var active = c.id === state.activeChatId;
      html += '<div class="chat-link' + (active ? " is-active" : "") + '" data-open-chat="' + c.id + '" role="button" tabindex="0">' +
        "<span>" + esc(c.title || "Conversación") + "</span>" +
        '<button class="chat-link__del" data-del-chat="' + c.id + '" title="Eliminar" aria-label="Eliminar" type="button">' + ICON.trash + "</button>" +
        "</div>";
    });
    box.innerHTML = html;
  }

  /* ---------- routing ---------- */
  function setView(view) { state.view = view; save(); renderAll(); closeSidebar(); }
  function openChat(id) { state.activeChatId = id; state.view = "chat"; save(); renderAll(); closeSidebar(); }
  function newChat() {
    state.activeChatId = null; state.view = "chat"; save(); renderAll(); closeSidebar();
    var ta = $("#composerInput"); if (ta) ta.focus();
  }
  function deleteChat(id) {
    state.chats = state.chats.filter(function (c) { return c.id !== id; });
    if (state.activeChatId === id) state.activeChatId = null;
    save(); renderAll();
  }
  function renderAll() { renderThemePicker(); renderNav(); renderHistory(); renderView(); updateTitle(); }
  function updateTitle() {
    var titles = { chat: "Chat", search: "Buscar", artifacts: "Artefactos", routines: "Rutinas", radar: "Radar", connect: "Conectar" };
    $("#viewTitle").textContent = titles[state.view] || "Chat";
  }

  /* ---------- view renderer ---------- */
  function renderView() {
    var v = $("#view");
    switch (state.view) {
      case "search": return renderSearch(v);
      case "artifacts": return renderArtifacts(v);
      case "routines": return renderRoutines(v);
      case "radar": return renderRadar(v);
      case "connect": return renderConnect(v);
      default: return renderChat(v);
    }
  }

  /* ---------- chat ---------- */
  function renderChat(container) {
    var chat = getActiveChat();
    var hasMessages = chat && chat.messages.length > 0;
    var body;
    var myName = (state.profile && state.profile.name) ? String(state.profile.name).trim() : "";
    if (!hasMessages) {
      body = '<div class="empty">' +
        '<img class="empty__logo" src="/giallpro/static/logo.svg" alt="giallpro" width="64" height="64" />' +
        '<h1>' + (myName ? "Hola, " + esc(myName) + ". " : "") + "\u00bfEn qu\u00e9 te puedo ayudar <em>hoy</em>?</h1>" +
        '<p>Tu asistente personal con IA, gratis para todos. Pregunta, crea, organiza y automatiza lo que necesites.</p>' +
        (myName ? "" : '<button class="onboarding-pill" data-nav="connect" type="button">' + ICON.spark + " Personaliza tu asistente en 30 segundos</button>") +
        '<div class="chips">' + CHIPS.map(function (c) {
          return '<button class="chip" data-chip="' + esc(c.prompt) + '" type="button">' + esc(c.text) + "<small>" + esc(c.sub) + "</small></button>";
        }).join("") + "</div>" +
        '<div class="quick-links"><span class="quick-links__label">Funciones</span>' +
          '<button class="quick-link" data-nav="search" type="button">' + ICON.search + " Buscar</button>" +
          '<button class="quick-link" data-nav="artifacts" type="button">' + ICON.artifacts + " Artefactos</button>" +
          '<button class="quick-link" data-nav="routines" type="button">' + ICON.routines + " Rutinas</button>" +
          '<button class="quick-link" data-nav="radar" type="button">' + ICON.radar + " Radar</button>" +
          '<button class="quick-link" data-nav="connect" type="button">' + ICON.connect + " Conectar</button>" +
        "</div></div>";
    } else {
      body = '<div class="chat__inner">' + chat.messages.map(function (m, i) { return messageHtml(m, i, chat.messages.length); }).join("") + "</div>";
    }
    container.innerHTML =
      '<div class="chat">' +
        '<div class="chat__scroll" id="chatScroll">' + body + "</div>" +
        '<button class="scroll-down" id="scrollDownBtn" type="button" aria-label="Ir al final">' + ICON.chevronDown + "</button>" +
        '<div class="composer-wrap"><form class="composer" id="composer" autocomplete="off">' +
          '<button class="composer__btn" id="attachBtn" type="button" title="Adjuntar archivo" aria-label="Adjuntar archivo">' + ICON.clip + "</button>" +
          '<textarea id="composerInput" rows="1" placeholder="Escribe o dicta tu mensaje\u2026" aria-label="Mensaje"></textarea>' +
          '<button class="composer__btn" id="micBtn" type="button" title="Dictar por voz" aria-label="Dictar por voz">' + ICON.mic + "</button>" +
          '<button class="composer__btn composer__send" id="sendBtn" type="submit" title="Enviar" aria-label="Enviar"' + (streaming ? " disabled" : "") + ">" + ICON.send + "</button>" +
        "</form>" +
        '<div class="composer__hint">giallpro puede equivocarse. Verifica la informaci\u00f3n importante.</div>' +
        "</div></div>";
    bindComposer();
    bindMessageActions();
    bindScrollDown();
    if (hasMessages) scrollToBottom($("#chatScroll"));
  }

  function messageHtml(m, i, total) {
    var isUser = m.role === "user";
    var content = isUser
      ? '<div class="md"><p>' + esc(m.content).replace(/\n/g, "<br>") + "</p></div>"
      : renderMarkdown(m.content);
    var roleName = isUser ? "T\u00fa" : ("giallpro" + (m.persona && m.persona !== "general" ? " \u00b7 " + esc(personaName(m.persona)) : ""));
    var actions = isUser ? "" :
      '<div class="msg__actions">' +
        '<button class="mini-btn" data-msg-action="save" data-i="' + i + '" type="button">' + ICON.save + " Guardar artefacto</button>" +
        '<button class="mini-btn" data-msg-action="copy" data-i="' + i + '" type="button">' + ICON.copy + " Copiar</button>" +
        '<button class="mini-btn" data-msg-action="download" data-i="' + i + '" type="button">' + ICON.download + " Descargar</button>" +
        (i === total - 1 ? '<button class="mini-btn" data-msg-action="regen" data-i="' + i + '" type="button">' + ICON.refresh + " Regenerar</button>" : "") +
      "</div>";
    return '<div class="msg msg--' + (isUser ? "user" : "assistant") + '">' +
      '<div class="msg__avatar">' + (isUser ? ICON.user : "\u2733") + "</div>" +
      '<div class="msg__body"><div class="msg__role">' + roleName + "</div>" +
      '<div class="msg__content">' + content + "</div>" + actions + "</div></div>";
  }

  function bindMessageActions() {
    var btns = document.querySelectorAll("[data-msg-action]");
    for (var i = 0; i < btns.length; i++) {
      (function (btn) {
        btn.addEventListener("click", function () {
          var chat = getActiveChat(); if (!chat) return;
          var index = +btn.getAttribute("data-i");
          var msg = chat.messages[index];
          if (!msg) return;
          var action = btn.getAttribute("data-msg-action");
          if (action === "copy") copyText(msg.content);
          else if (action === "download") downloadMessage(msg, index);
          else if (action === "regen") regenerate();
          else saveArtifact(msg.content);
        });
      })(btns[i]);
    }
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { toast("Copiado al portapapeles"); }, function () { fallbackCopy(text); });
    } else fallbackCopy(text);
  }
  function fallbackCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text; document.body.appendChild(ta); ta.select();
    try { document.execCommand("copy"); toast("Copiado al portapapeles"); } catch (e) { toast("No se pudo copiar"); }
    document.body.removeChild(ta);
  }

  function bindComposer() {
    var ta = $("#composerInput"), form = $("#composer");
    if (!ta) return;
    autoGrow(ta);
    ta.addEventListener("input", function () { autoGrow(ta); });
    ta.addEventListener("keydown", function (e) {
      if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); submitComposer(); }
    });
    if (form) form.addEventListener("submit", function (e) { e.preventDefault(); submitComposer(); });
    var attach = $("#attachBtn"); if (attach) attach.addEventListener("click", function () { $("#fileInput").click(); });
    var mic = $("#micBtn"); if (mic) mic.addEventListener("click", startVoice);
    if (pendingPrefill) { ta.value = pendingPrefill; pendingPrefill = ""; autoGrow(ta); ta.focus(); }
  }
  function autoGrow(ta) { ta.style.height = "auto"; ta.style.height = Math.min(ta.scrollHeight, 200) + "px"; }
  function submitComposer() {
    var ta = $("#composerInput"); if (!ta) return;
    var text = ta.value; ta.value = ""; autoGrow(ta); sendMessage(text);
  }
  function prefillComposer(text) {
    var ta = $("#composerInput");
    if (ta) { ta.value = text; autoGrow(ta); ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); return; }
    pendingPrefill = text; state.view = "chat"; save(); renderAll();
    var t2 = $("#composerInput");
    if (t2) { t2.value = text; autoGrow(t2); t2.focus(); pendingPrefill = ""; }
  }

  function startVoice() {
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { toast("Tu navegador no soporta dictado por voz."); return; }
    var rec = new SR();
    rec.lang = navigator.language || "es-ES"; rec.interimResults = false; rec.maxAlternatives = 1;
    var mic = $("#micBtn"); if (mic) mic.classList.add("recording");
    rec.onresult = function (e) {
      var t = e.results[0][0].transcript;
      var ta = $("#composerInput");
      if (ta) { ta.value += (ta.value ? " " : "") + t; autoGrow(ta); }
    };
    rec.onerror = function () { toast("No se pudo dictar."); };
    rec.onend = function () { if (mic) mic.classList.remove("recording"); };
    try { rec.start(); } catch (e) { toast("No se pudo iniciar el dictado."); }
  }

  /* ---------- streaming chat ---------- */
  async function streamChat(messages, onDelta, options) {
    var body = { messages: messages };
    if (options && options.system) body.system = options.system;
    var res;
    try {
      res = await fetch(apiPath("/api/chat"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      });
    } catch (e) {
      return streamPollinations(messages, onDelta, options);
    }
    if (res.status === 404 || res.status === 405 || res.status >= 500) {
      return streamPollinations(messages, onDelta, options);
    }
    if (!res.ok || !res.body) throw new Error("No se pudo conectar con la IA.");
    var reader = res.body.getReader();
    var decoder = new TextDecoder();
    var buffer = "";
    var got = false;
    while (true) {
      var chunk = await reader.read();
      if (chunk.done) break;
      buffer += decoder.decode(chunk.value, { stream: true });
      var idx;
      while ((idx = buffer.indexOf("\n\n")) >= 0) {
        var raw = buffer.slice(0, idx).trim();
        buffer = buffer.slice(idx + 2);
        if (raw.indexOf("data:") !== 0) continue;
        var data = raw.slice(5).trim();
        if (data === "[DONE]") return;
        var obj;
        try { obj = JSON.parse(data); } catch (e) { continue; }
        if (obj.error) {
          if (!got) return streamPollinations(messages, onDelta, options);
          throw new Error(obj.error);
        }
        if (obj.delta) { got = true; onDelta(obj.delta); }
      }
    }
  }

  async function streamPollinations(messages, onDelta, options) {
    var payload = {
      model: "openai",
      messages: (options && options.system
        ? [{ role: "system", content: options.system }]
        : []).concat(messages),
      stream: false
    };
    var res = await fetch("https://text.pollinations.ai/openai", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    if (!res.ok) throw new Error("La IA gratuita está ocupada. Inténtalo en unos segundos.");
    var data = await res.json();
    var choice = data && data.choices && data.choices[0];
    var text = choice && choice.message && choice.message.content;
    if (!text) throw new Error("La IA no devolvió texto. Inténtalo de nuevo.");
    var tokens = text.match(/\S+\s*/g) || [text];
    for (var i = 0; i < tokens.length; i++) {
      onDelta(tokens[i]);
      await new Promise(function (resolve) { setTimeout(resolve, 12); });
    }
  }

  async function sendMessage(text) {
    if (streaming) return;
    text = (text || "").trim();
    if (!text) return;
    var chat = getActiveChat();
    if (!chat) chat = createChat();
    chat.messages.push({ role: "user", content: text, ts: Date.now() });
    if (!chat.title) chat.title = text.replace(/\s+/g, " ").slice(0, 60);
    state.view = "chat";
    save();
    renderAll();
    await complete(chat);
  }

  async function complete(chat) {
    if (streaming) return;
    if (!chat || !chat.messages.length) return;
    streaming = true;
    var sendBtn = $("#sendBtn"); if (sendBtn) sendBtn.disabled = true;
    var scroll = $("#chatScroll");
    var listEl = $(".chat__inner");
    if (!listEl) { renderAll(); listEl = $(".chat__inner"); }
    if (!listEl) { streaming = false; return; }

    var persona = currentPersona();
    var systemExtra = [profilePrompt(), persona.prompt].filter(Boolean).join("\n\n");
    var roleLabel = "giallpro" + (persona.id !== "general" ? " \u00b7 " + esc(persona.name) : "");
    var wrap = document.createElement("div");
    wrap.className = "msg msg--assistant is-streaming";
    wrap.innerHTML = '<div class="msg__avatar">\u2733</div><div class="msg__body"><div class="msg__role">' + roleLabel + "</div>" +
      '<div class="msg__content"><div class="typing"><span></span><span></span><span></span></div></div></div>';
    listEl.appendChild(wrap);
    scrollToBottom(scroll);
    var contentEl = wrap.querySelector(".msg__content");
    var payload = chat.messages.slice(-20).map(function (m) { return { role: m.role, content: m.content }; });
    var acc = "", started = false;

    try {
      await streamChat(payload, function (delta) {
        acc += delta;
        if (!started) { started = true; contentEl.innerHTML = ""; }
        contentEl.innerHTML = renderMarkdown(acc);
        scrollToBottom(scroll);
      }, { system: systemExtra });
    } catch (err) {
      if (!acc) contentEl.innerHTML = '<p style="color:var(--danger)">' + esc(err.message || "Error de conexi\u00f3n") + "</p>";
      else { acc += "\n\n_[Se interrumpi\u00f3 la conexi\u00f3n]_"; contentEl.innerHTML = renderMarkdown(acc); }
    }

    if (!acc.trim()) acc = "No he podido generar una respuesta ahora mismo. Int\u00e9ntalo de nuevo.";
    chat.messages.push({ role: "assistant", content: acc.trim(), ts: Date.now(), persona: persona.id });
    streaming = false;
    save();
    renderAll();
    scrollToBottom($("#chatScroll"));
  }

  async function regenerate() {
    if (streaming) return;
    var chat = getActiveChat();
    if (!chat || !chat.messages.length) { toast("No hay nada que regenerar."); return; }
    while (chat.messages.length && chat.messages[chat.messages.length - 1].role === "assistant") chat.messages.pop();
    if (!chat.messages.length || chat.messages[chat.messages.length - 1].role !== "user") {
      toast("No hay nada que regenerar.");
      return;
    }
    save();
    renderAll();
    await complete(chat);
  }

  function askOnce(prompt) {
    var acc = "";
    return streamChat([{ role: "user", content: prompt }], function (d) { acc += d; }, { system: profilePrompt() }).then(function () { return acc.trim(); });
  }

  /* ---------- artifacts ---------- */
  function saveArtifact(content) {
    var firstLine = (content || "").split("\n").map(function (l) { return l.replace(/^#+\s*/, "").trim(); }).filter(Boolean)[0] || "Artefacto";
    var title = firstLine.slice(0, 70);
    if (firstLine.length > title.length) title = title.replace(/\s+\S*$/, "") + "…";
    state.artifacts.unshift({ id: uid(), title: title, content: content, ts: Date.now() });
    save();
    toast("Guardado en Artefactos");
    if (state.view === "artifacts") renderView();
  }

  function renderArtifacts(container) {
    var html = '<div class="panel"><div class="panel__head"><h2>Artefactos</h2>' +
      "<p>Guarda respuestas \u00fatiles de giallpro como documentos reutilizables. Todo se guarda en este navegador.</p></div>";
    if (state.artifacts.length) {
      html += '<div class="panel__tools"><button class="btn btn--ghost" id="artExport" type="button">' + ICON.download + " Exportar JSON</button></div>";
    }
    if (!state.artifacts.length) {
      html += '<div class="empty-state">A\u00fan no tienes artefactos.<br>En el chat, pulsa <strong>Guardar artefacto</strong> bajo una respuesta de giallpro.</div>';
    } else {
      html += '<div class="list-grid">' + state.artifacts.map(function (a) {
        return '<div class="card"><div class="card__top"><div class="card__icon">' + ICON.artifacts + "</div>" +
          '<div class="card__grow"><div class="card__title">' + esc(a.title) + '</div><div class="card__meta">' + fmtTime(a.ts) + "</div></div></div>" +
          '<div class="card__body" style="max-height:220px;overflow:auto">' + esc(a.content) + "</div>" +
          '<div class="card__actions">' +
            '<button class="btn btn--ghost" data-copy-artifact="' + a.id + '" type="button">' + ICON.copy + " Copiar</button>" +
            '<button class="btn btn--ghost" data-dl-artifact="' + a.id + '" type="button">' + ICON.download + " Descargar</button>" +
            '<button class="btn btn--ghost btn--danger" data-del-artifact="' + a.id + '" type="button">' + ICON.trash + " Eliminar</button>" +
          "</div></div>";
      }).join("") + "</div>";
    }
    html += "</div>";
    container.innerHTML = html;
    document.querySelectorAll("[data-copy-artifact]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var a = state.artifacts.filter(function (x) { return x.id === btn.getAttribute("data-copy-artifact"); })[0];
        if (a) copyText(a.content);
      });
    });
    document.querySelectorAll("[data-dl-artifact]").forEach(function (btn) {
      btn.addEventListener("click", function () { downloadArtifact(btn.getAttribute("data-dl-artifact")); });
    });
    document.querySelectorAll("[data-del-artifact]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.artifacts = state.artifacts.filter(function (x) { return x.id !== btn.getAttribute("data-del-artifact"); });
        save(); renderView(); toast("Artefacto eliminado");
      });
    });
    var exp = $("#artExport");
    if (exp) exp.addEventListener("click", exportArtifacts);
  }

  /* ---------- routines ---------- */
  function renderRoutines(container) {
    var html = '<div class="panel"><div class="panel__head"><h2>Rutinas</h2>' +
      "<p>Crea tareas que giallpro ejecuta por ti de forma recurrente: resúmenes, planes, recordatorios o informes.</p></div>";
    html += '<div class="card"><div class="card__title" style="margin-bottom:12px">Nueva rutina</div>' +
      '<div class="field"><label for="rtName">Nombre</label><input class="input" id="rtName" placeholder="Ej: Resumen matutino" /></div>' +
      '<div class="field"><label for="rtPrompt">Instrucción para giallpro</label><textarea class="textarea" id="rtPrompt" placeholder="Ej: Dame un resumen breve de prioridades y una idea para empezar el día."></textarea></div>' +
      '<div class="field"><label for="rtFreq">Frecuencia</label><select class="select" id="rtFreq">' +
        '<option value="manual">Manual</option><option value="daily">Cada día</option><option value="weekly">Cada semana</option>' +
      "</select></div>" +
      '<button class="btn btn--primary" id="rtAdd" type="button">' + ICON.plus + " Crear rutina</button></div>";
    if (!state.routines.length) {
      html += '<div class="empty-state">Todavía no hay rutinas. Crea la primera arriba.</div>';
    } else {
      html += '<div class="list-grid" style="margin-top:6px">' + state.routines.map(function (r) {
        return '<div class="card"><div class="card__top">' +
          '<div class="card__icon">' + ICON.routines + "</div>" +
          '<div class="card__grow"><div class="card__title">' + esc(r.name) + '</div>' +
          '<div class="card__meta">' + freqLabel(r.freq) + (r.lastRun ? " · última: " + fmtTime(r.lastRun) : " · sin ejecutar") + "</div></div>" +
          '<label class="switch" title="Activar / desactivar"><input type="checkbox" data-toggle-routine="' + r.id + '"' + (r.enabled ? " checked" : "") + " /><span></span></label>" +
          "</div>" +
          '<div class="card__body">' + esc(r.prompt) + "</div>" +
          (r.lastResult ? '<div class="card__body" style="border-top:1px solid var(--border);padding-top:10px;margin-top:10px"><strong style="color:var(--text)">Último resultado:</strong><br>' + esc(r.lastResult) + "</div>" : "") +
          '<div class="card__actions">' +
            '<button class="btn" data-run-routine="' + r.id + '" type="button"' + (r.running ? " disabled" : "") + ">" + (r.running ? '<span class="spinner"></span> Ejecutando…' : ICON.play + " Ejecutar ahora") + "</button>" +
            '<button class="btn btn--ghost btn--danger" data-del-routine="' + r.id + '" type="button">' + ICON.trash + " Eliminar</button>" +
          "</div></div>";
      }).join("") + "</div>";
    }
    html += '<p class="section-note">Las rutinas se ejecutan mientras la app está abierta. Para ejecución en segundo plano 24/7 hace falta un planificador en el servidor.</p></div>';
    container.innerHTML = html;

    var add = $("#rtAdd");
    if (add) add.addEventListener("click", function () {
      var name = ($("#rtName").value || "").trim();
      var prompt = ($("#rtPrompt").value || "").trim();
      var freq = $("#rtFreq").value || "manual";
      if (!prompt) { toast("Escribe una instrucción para la rutina."); return; }
      state.routines.unshift({ id: uid(), name: name || "Rutina", prompt: prompt, freq: freq, enabled: true, lastRun: null, lastResult: "" });
      save(); renderView(); toast("Rutina creada");
    });
    document.querySelectorAll("[data-toggle-routine]").forEach(function (cb) {
      cb.addEventListener("change", function () {
        var r = findRoutine(cb.getAttribute("data-toggle-routine"));
        if (r) { r.enabled = cb.checked; save(); }
      });
    });
    document.querySelectorAll("[data-run-routine]").forEach(function (btn) {
      btn.addEventListener("click", function () { runRoutine(btn.getAttribute("data-run-routine")); });
    });
    document.querySelectorAll("[data-del-routine]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.routines = state.routines.filter(function (x) { return x.id !== btn.getAttribute("data-del-routine"); });
        save(); renderView(); toast("Rutina eliminada");
      });
    });
  }
  function findRoutine(id) { return state.routines.filter(function (r) { return r.id === id; })[0]; }
  function freqLabel(f) { return f === "daily" ? "Diaria" : f === "weekly" ? "Semanal" : "Manual"; }
  async function runRoutine(id) {
    var r = findRoutine(id);
    if (!r || r.running) return;
    r.running = true; save(); renderView();
    try {
      var result = await askOnce(r.prompt);
      r.lastResult = result || "(sin resultado)";
      r.lastRun = Date.now();
    } catch (e) {
      r.lastResult = "No se pudo ejecutar: " + (e.message || "error");
    }
    r.running = false; save(); renderView();
    toast("Rutina ejecutada");
  }
  async function runDueRoutines() {
    var now = Date.now(), DAY = 86400000;
    var due = state.routines.filter(function (r) {
      if (!r.enabled || r.running) return false;
      if (r.freq === "daily") return !r.lastRun || now - r.lastRun > DAY;
      if (r.freq === "weekly") return !r.lastRun || now - r.lastRun > 7 * DAY;
      return false;
    });
    for (var i = 0; i < due.length; i++) {
      try {
        var result = await askOnce(due[i].prompt);
        due[i].lastResult = result || "(sin resultado)";
        due[i].lastRun = Date.now();
        save();
      } catch (e) {}
    }
    if (due.length && state.view === "routines") renderView();
  }

  /* ---------- radar ---------- */
  function renderRadar(container) {
    var html = '<div class="panel"><div class="panel__head"><h2>Radar</h2>' +
      "<p>giallpro trabaja en segundo plano y te propone formas de ayudarte: ideas, recordatorios y mejoras para tu d\u00eda.</p></div>";
    html += '<div class="card"><div class="field"><label for="radarTopic">\u00bfSobre qu\u00e9 quieres ideas? (opcional)</label>' +
      '<input class="input" id="radarTopic" placeholder="Ej: productividad, finanzas, bienestar, mi negocio\u2026" value="' + esc(state.radarTopic) + '" /></div>' +
      '<button class="btn btn--primary" id="radarScan" type="button"' + (state._radarScanning ? " disabled" : "") + ">" +
      (state._radarScanning ? '<span class="spinner"></span> Escaneando\u2026' : ICON.spark + " Escanear ahora") + "</button></div>";
    if (state.radar.length) {
      html += '<div class="panel__tools"><button class="btn btn--ghost btn--danger" id="radarClear" type="button">' + ICON.trash + " Limpiar todo</button></div>";
    }
    if (!state.radar.length) {
      html += '<div class="empty-state">El Radar est\u00e1 vac\u00edo. Pulsa <strong>Escanear ahora</strong> para recibir sugerencias proactivas.</div>';
    } else {
      html += '<div class="list-grid">' + state.radar.map(function (item) {
        return '<div class="card"><div class="card__top"><div class="card__icon">' + ICON.radar + "</div>" +
          '<div class="card__grow"><div class="card__body" style="margin:0">' + esc(item.text) + "</div>" +
          '<div class="card__meta" style="margin-top:6px">' + fmtTime(item.ts) + "</div></div>" +
          '<button class="icon-btn" data-del-radar="' + item.id + '" type="button" title="Quitar" aria-label="Quitar">' + ICON.trash + "</button>" +
          "</div></div>";
      }).join("") + "</div>";
    }
    html += "</div>";
    container.innerHTML = html;
    var scan = $("#radarScan");
    if (scan) scan.addEventListener("click", function () {
      state.radarTopic = $("#radarTopic").value || "";
      scanRadar();
    });
    var clear = $("#radarClear");
    if (clear) clear.addEventListener("click", function () { state.radar = []; save(); renderView(); toast("Radar vaciado"); });
    document.querySelectorAll("[data-del-radar]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.radar = state.radar.filter(function (x) { return x.id !== btn.getAttribute("data-del-radar"); });
        save(); renderView();
      });
    });
  }
  async function scanRadar() {
    if (state._radarScanning) return;
    state._radarScanning = true; save(); renderView();
    var topic = (state.radarTopic || "").trim() || "organización personal, agenda, productividad y bienestar";
    var prompt = 'Eres el "Radar" de giallpro. Genera exactamente 4 sugerencias proactivas, concretas y útiles para el usuario sobre: ' + topic +
      ". Devuelve SOLO una lista, una idea por línea, cada línea empezando por '- '. Máximo 20 palabras por idea, en español, sin introducción.";
    try {
      var result = await askOnce(prompt);
      var lines = result.split("\n").map(function (l) { return l.replace(/^\s*[-*•]\s*/, "").trim(); }).filter(function (l) { return l.length > 2; });
      if (!lines.length) lines = [result];
      lines.slice(0, 6).forEach(function (text) { state.radar.unshift({ id: uid(), text: text, ts: Date.now() }); });
    } catch (e) {
      toast("No se pudo escanear el Radar.");
    }
    state._radarScanning = false; save(); renderView();
  }

  /* ---------- connect ---------- */
  function setupHeroHtml() {
    var account = !!cloudState.user;
    var profile = !!(state.profile && state.profile.name);
    var wa = !!appConfig.whatsappEnabled;
    function step(n, title, sub, done) {
      return '<div class="setup-step' + (done ? " is-done" : "") + '"><span>' + (done ? "✓" : n) + "</span><div><strong>" + title + "</strong><small>" + sub + "</small></div></div>";
    }
    return '<div class="setup-hero"><div class="setup-hero__text">' +
      '<span class="setup-hero__eyebrow">Primeros pasos</span>' +
      "<h3>Tu giallpro en 3 pasos</h3>" +
      "<p>Entra, pon tu nombre y vincula WhatsApp. Todo lo demás es opcional.</p></div>" +
      '<div class="setup-steps">' +
        step(1, "Cuenta", account ? "Lista" : "Inicia sesión", account) +
        step(2, "Tu perfil", profile ? "Listo" : "Nombre y tono", profile) +
        step(3, "WhatsApp", wa ? "Disponible" : "Opcional", false) +
      "</div></div>";
  }

  function renderConnect(container) {
    var loggedIn = !!cloudState.user;
    var html = '<div class="panel"><div class="panel__head"><h2>Conectar</h2>' +
      "<p>Activa los conectores de tus apps favoritas para que giallpro pueda ayudarte con ellas.</p></div>";
    html += setupHeroHtml();
    html += accountCardHtml();
    html += profileCardHtml();
    html += whatsappCardHtml();
    html += appearanceCardHtml();
    html += '<div class="list-grid">' + CONNECTORS.map(function (c) {
      var on = !!state.connectors[c.id];
      return '<div class="row"><div class="row__icon">' + ICON[c.icon] + "</div>" +
        '<div class="row__main"><div class="row__title">' + esc(c.name) + '</div><div class="row__sub">' + esc(c.desc) + "</div></div>" +
        '<label class="switch" title="Conectar / desconectar"><input type="checkbox" data-connector="' + c.id + '"' + (on ? " checked" : "") + " /><span></span></label></div>";
    }).join("") + "</div>";
    html += '<div class="connector-test"><button class="btn" id="testConnectors" type="button">' + ICON.refresh + " Probar conexiones</button>" +
      '<span class="section-note">Consulta tus datos reales con el token de Google.</span></div><div id="connectorResults"></div>';
    html += '<div class="card app-card"><div class="card__top"><div class="card__icon">' + ICON.install + "</div>" +
      '<div class="card__grow"><div class="card__title">Aplicaci\u00f3n y datos</div>' +
      '<div class="card__meta">Instala giallpro, descarga el logo o ll\u00e9vate tus datos</div></div></div>' +
      '<div class="card__actions">' +
        '<button class="btn" id="installBtn" type="button">' + ICON.install + " Instalar app</button>" +
        '<a class="btn" href="/giallpro/static/logo.svg" download="giallpro-logo.svg">' + ICON.download + " Logo SVG</a>" +
        '<a class="btn" href="/giallpro/static/icons/icon-512.png" download="giallpro-icon-512.png">' + ICON.download + " Icono PNG</a>" +
        '<button class="btn" id="exportDataBtn" type="button">' + ICON.download + " Exportar datos</button>" +
        '<button class="btn btn--ghost btn--danger" id="clearDataBtn" type="button">' + ICON.trash + " Borrar datos</button>" +
      "</div></div>";
    html += '<p class="section-note">' + (loggedIn
      ? "Conectores guardados en tu cuenta. Para leer datos reales de Gmail, Calendar o Drive hay que autorizar los scopes de Google correspondientes y activar sus APIs."
      : "Conectores activos en este navegador. Inicia sesión para sincronizarlos entre dispositivos.") + "</p></div>";
    container.innerHTML = html;
    document.querySelectorAll("[data-connector]").forEach(function (cb) {
      cb.addEventListener("change", function () {
        state.connectors[cb.getAttribute("data-connector")] = cb.checked;
        save();
        toast((cb.checked ? "Conector activado: " : "Conector desactivado: ") + cb.getAttribute("data-connector"));
      });
    });
    var install = $("#installBtn"); if (install) install.addEventListener("click", installApp);
    var exp = $("#exportDataBtn"); if (exp) exp.addEventListener("click", exportData);
    var clr = $("#clearDataBtn"); if (clr) clr.addEventListener("click", clearData);
    var gl = $("#googleLogin"); if (gl) gl.addEventListener("click", cloudSignIn);
    var sn = $("#syncNow"); if (sn) sn.addEventListener("click", cloudSyncNow);
    var lo = $("#cloudLogout"); if (lo) lo.addEventListener("click", cloudLogout);
    var tc = $("#testConnectors"); if (tc) tc.addEventListener("click", testConnectors);
    var waLogin = $("#waLogin"); if (waLogin) waLogin.addEventListener("click", cloudSignIn);
    var waInstall = $("#waInstall"); if (waInstall) waInstall.addEventListener("click", installApp);
    var waGen = $("#waGenerate"); if (waGen) waGen.addEventListener("click", waGenerateCode);
    var waUn = $("#waUnlink"); if (waUn) waUn.addEventListener("click", waUnlinkAccount);
    if (cloudState.user && appConfig.whatsappEnabled) refreshWhatsAppStatus();
    var pfSave = $("#pfSave");
    if (pfSave) pfSave.addEventListener("click", function () {
      state.profile = {
        name: (($("#pfName") || {}).value || "").trim().slice(0, 80),
        tone: (($("#pfTone") || {}).value || "cercano"),
        language: (($("#pfLang") || {}).value || "auto"),
        about: (($("#pfAbout") || {}).value || "").trim().slice(0, 1000),
        instructions: (($("#pfInstructions") || {}).value || "").trim().slice(0, 2000)
      };
      save();
      toast("Perfil guardado. giallpro lo usará en el chat y en WhatsApp.");
      renderAll();
    });
    var sbSave = $("#sbSave");
    if (sbSave) sbSave.addEventListener("click", async function () {
      var urlEl = $("#sbUrl"), keyEl = $("#sbKey");
      sbSave.disabled = true;
      var res = await cloud.setConfig(urlEl ? urlEl.value : "", keyEl ? keyEl.value : "");
      sbSave.disabled = false;
      if (res && res.ready) {
        toast("Supabase conectado. Ya puedes iniciar sesión.");
        renderView();
      } else {
        var msg = (res && res.error && res.error.message) || "No se pudo conectar. Revisa la URL y la anon key.";
        var errEl = $("#sbError");
        if (errEl) errEl.textContent = msg;
        toast(msg);
      }
    });
    var sbForget = $("#sbForget");
    if (sbForget) sbForget.addEventListener("click", async function () {
      await cloud.clearConfig();
      toast("Configuración de Supabase eliminada de este navegador.");
      renderView();
    });
    var em = $("#emailLogin");
    if (em) em.addEventListener("click", async function () {
      var input = $("#emailInput");
      var email = input ? input.value.trim() : "";
      if (!email) { toast("Escribe tu correo."); return; }
      em.disabled = true;
      var res = await cloud.signInWithEmail(email);
      em.disabled = false;
      if (res && res.error) toast(res.error.message || "No se pudo enviar el enlace.");
      else toast("Enlace enviado. Revisa tu correo y la carpeta de spam.");
    });
  }

  /* ---------- search ---------- */
  function renderSearch(container) {
    container.innerHTML = '<div class="panel"><div class="panel__head"><h2>Buscar</h2>' +
      "<p>Encuentra en tus conversaciones y artefactos guardados.</p></div>" +
      '<div class="search-bar"><input class="input" id="searchInput" placeholder="Busca mensajes, conversaciones o artefactos…" value="' + esc(state.searchQuery) + '" /></div>' +
      '<div id="searchResults"></div></div>';
    var input = $("#searchInput");
    input.addEventListener("input", function () { state.searchQuery = input.value; save(); renderSearchResults(); });
    renderSearchResults();
    input.focus();
  }
  function renderSearchResults() {
    var box = $("#searchResults");
    if (!box) return;
    var q = (state.searchQuery || "").trim().toLowerCase();
    if (!q) { box.innerHTML = '<div class="empty-state">Escribe algo para buscar en tus conversaciones y artefactos.</div>'; return; }
    var chatResults = state.chats.filter(function (c) {
      if ((c.title || "").toLowerCase().indexOf(q) >= 0) return true;
      return c.messages.some(function (m) { return (m.content || "").toLowerCase().indexOf(q) >= 0; });
    });
    var artResults = state.artifacts.filter(function (a) {
      return (a.title || "").toLowerCase().indexOf(q) >= 0 || (a.content || "").toLowerCase().indexOf(q) >= 0;
    });
    var html = "";
    if (chatResults.length) {
      html += '<div class="result-group"><h3>Conversaciones</h3>' + chatResults.map(function (c) {
        return '<div class="row" data-open-chat="' + c.id + '" style="cursor:pointer"><div class="row__icon">' + ICON.chat + "</div>" +
          '<div class="row__main"><div class="row__title">' + highlight(c.title || "Conversaci\u00f3n", q) + '</div><div class="row__sub">' + highlight(snippet(c, q), q) + "</div></div></div>";
      }).join("") + "</div>";
    }
    if (artResults.length) {
      html += '<div class="result-group"><h3>Artefactos</h3>' + artResults.map(function (a) {
        return '<div class="row"><div class="row__icon">' + ICON.artifacts + "</div>" +
          '<div class="row__main"><div class="row__title">' + highlight(a.title, q) + '</div><div class="row__sub">' + highlight((a.content || "").slice(0, 140), q) + "</div></div></div>";
      }).join("") + "</div>";
    }
    if (!chatResults.length && !artResults.length) html = '<div class="empty-state">Sin resultados para \u201c' + esc(state.searchQuery) + "\u201d.</div>";
    box.innerHTML = html;
  }
  function snippet(chat, q) {
    for (var i = 0; i < chat.messages.length; i++) {
      var idx = (chat.messages[i].content || "").toLowerCase().indexOf(q);
      if (idx >= 0) {
        var s = chat.messages[i].content.slice(Math.max(0, idx - 40), idx + 100);
        return (idx > 0 ? "…" : "") + s + "…";
      }
    }
    return ((chat.messages[0] && chat.messages[0].content) || "").slice(0, 140);
  }

  /* ---------- sidebar controls ---------- */
  function openSidebar() { $("#sidebar").classList.add("open"); $("#scrim").classList.add("show"); }
  function closeSidebar() { $("#sidebar").classList.remove("open"); $("#scrim").classList.remove("show"); }

  /* ---------- global events ---------- */
  document.addEventListener("click", function (e) {
    var codeCopy = e.target.closest(".codeblock__copy");
    if (codeCopy) {
      var blockEl = codeCopy.closest(".codeblock");
      var codeEl = blockEl ? blockEl.querySelector("code") : null;
      if (codeEl) copyText(codeEl.textContent);
      return;
    }
    var delBtn = e.target.closest("[data-del-chat]");
    if (delBtn) { e.stopPropagation(); deleteChat(delBtn.getAttribute("data-del-chat")); return; }
    var navBtn = e.target.closest("[data-nav]");
    if (navBtn) { setView(navBtn.getAttribute("data-nav")); return; }
    var themeBtn = e.target.closest("[data-theme-set]");
    if (themeBtn) { setTheme(themeBtn.getAttribute("data-theme-set")); return; }
    var openBtn = e.target.closest("[data-open-chat]");
    if (openBtn) { openChat(openBtn.getAttribute("data-open-chat")); return; }
    var chip = e.target.closest("[data-chip]");
    if (chip) { prefillComposer(chip.getAttribute("data-chip")); return; }
  });

  function init() {
    try {
      if (localStorage.getItem(UI_VERSION_KEY) !== "aurora-v1") {
        state.theme = "aurora";
        localStorage.setItem(UI_VERSION_KEY, "aurora-v1");
        save();
      }
    } catch (e) {}
    applyTheme();
    $("#brandHome").addEventListener("click", function (e) { e.preventDefault(); newChat(); });
    $("#newTop").addEventListener("click", newChat);
    $("#menuBtn").addEventListener("click", openSidebar);
    $("#scrim").addEventListener("click", closeSidebar);
    $("#accountBtn").addEventListener("click", function () {
      if (cloudState.user) { setView("connect"); return; }
      cloudSignIn();
    });
    renderPersonaOptions();
    var personaSel = $("#personaSel");
    if (personaSel) personaSel.addEventListener("change", function (e) {
      state.persona = e.target.value || "general";
      save();
      toast("Personalidad: " + currentPersona().name);
    });
    var expBtn = $("#exportChatBtn"); if (expBtn) expBtn.addEventListener("click", exportChat);
    var instTop = $("#installTop"); if (instTop) instTop.addEventListener("click", installApp);
    window.addEventListener("beforeinstallprompt", function (e) {
      e.preventDefault(); deferredInstall = e; updateInstallUI();
    });
    window.addEventListener("appinstalled", function () {
      deferredInstall = null; updateInstallUI(); toast("giallpro instalada 🎉");
    });
    document.addEventListener("keydown", function (e) {
      var mod = e.metaKey || e.ctrlKey;
      var tag = (e.target && e.target.tagName) || "";
      var typing = tag === "INPUT" || tag === "TEXTAREA" || (e.target && e.target.isContentEditable);
      if (mod && (e.key === "k" || e.key === "K")) {
        e.preventDefault();
        setView("search");
        setTimeout(function () { var i = $("#searchInput"); if (i) i.focus(); }, 60);
      } else if (!mod && e.key === "/" && !typing) {
        e.preventDefault();
        var ta = $("#composerInput"); if (ta) ta.focus();
      } else if (e.key === "Escape") {
        closeSidebar();
      }
    });
    registerServiceWorker();
    $("#fileInput").addEventListener("change", function (e) {
      var files = Array.prototype.slice.call(e.target.files || []);
      if (!files.length) return;
      files.forEach(function (file) {
        if (file.type && file.type.indexOf("image/") === 0) { toast("Imagen adjunta: " + file.name + " (describe lo que necesitas)."); return; }
        var reader = new FileReader();
        reader.onload = function () {
          prefillComposer("[Archivo: " + file.name + "]\n" + String(reader.result).slice(0, 8000) + "\n\n");
          toast("Archivo cargado: " + file.name);
        };
        reader.readAsText(file);
      });
      e.target.value = "";
    });
    updateAccountUI();
    loadAppConfig().then(function () {
      if (state.view === "connect") renderView();
    });
    if (cloud) {
      cloud.on(handleCloudEvent);
      cloud.init().then(function (res) {
        cloudState.configured = cloudConfigured();
        cloudState.ready = !!(res && res.ready);
        cloudState.user = res && res.user ? res.user : null;
        updateAccountUI();
        if (state.view === "connect") renderView();
      }).catch(function () {});
    }
    renderAll();
    handleShortcutParams();
    setTimeout(runDueRoutines, 1200);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
