/* giallpro · nube con Supabase: Google, email y sincronización */
(function () {
  "use strict";

  var TABLE = "giallpro_state";
  var CONFIG_KEY = "giallpro.cloud.config.v1";
  var client = null;
  var config = { url: "", anonKey: "", googleEnabled: false, googleScopes: "", source: "none" };
  var user = null;
  var saveTimer = null;
  var listeners = [];
  var initPromise = null;
  var authBound = false;

  function emit(evt) {
    listeners.forEach(function (fn) {
      try { fn(evt); } catch (e) { /* un listener roto no debe romper el resto */ }
    });
  }

  function on(fn) { if (typeof fn === "function") listeners.push(fn); }

  function readLocalConfig() {
    try {
      var raw = localStorage.getItem(CONFIG_KEY);
      if (!raw) return null;
      var obj = JSON.parse(raw);
      if (obj && obj.supabaseUrl && obj.supabaseAnonKey) return obj;
    } catch (e) { /* configuración local corrupta */ }
    return null;
  }

  function saveLocalConfig(obj) {
    try { localStorage.setItem(CONFIG_KEY, JSON.stringify(obj)); } catch (e) {}
  }

  function clearLocalConfig() {
    try { localStorage.removeItem(CONFIG_KEY); } catch (e) {}
  }

  async function loadConfig() {
    var local = readLocalConfig();
    if (local) {
      config.url = String(local.supabaseUrl || "").trim().replace(/\/$/, "");
      config.anonKey = String(local.supabaseAnonKey || "").trim();
      config.googleEnabled = true;
      config.googleScopes = String(local.googleScopes || "").trim();
      config.source = "local";
      return;
    }
    try {
      var apiBase = "";
      try { apiBase = localStorage.getItem("giallpro.api.base.v1") || ""; } catch (e) {}
      try {
        var fromUrl = new URLSearchParams(location.search).get("api");
        if (fromUrl) apiBase = fromUrl.replace(/\/+$/, "");
      } catch (e) {}
      var res = await fetch((apiBase || "") + "/api/config", { cache: "no-store", headers: { Accept: "application/json" } });
      if (res.ok) {
        var data = await res.json();
        config.url = String(data.supabaseUrl || "").trim().replace(/\/$/, "");
        config.anonKey = String(data.supabaseAnonKey || "").trim();
        config.googleEnabled = Boolean(data.googleEnabled);
        config.googleScopes = String(data.googleScopes || "").trim();
        config.source = config.url && config.anonKey ? "server" : "none";
      }
    } catch (e) { /* sin backend: modo local */ }
  }

  async function init() {
    if (initPromise) return initPromise;
    initPromise = (async function () {
      config = { url: "", anonKey: "", googleEnabled: false, googleScopes: "", source: "none" };
      await loadConfig();

      if (!config.url || !config.anonKey) {
        emit({ type: "unconfigured", reason: "config" });
        return { ready: false, user: null, source: config.source };
      }
      if (!window.supabase || typeof window.supabase.createClient !== "function") {
        emit({ type: "unconfigured", reason: "lib" });
        return { ready: false, user: null, source: config.source };
      }

      try {
        client = window.supabase.createClient(config.url, config.anonKey, {
          auth: {
            persistSession: true,
            autoRefreshToken: true,
            detectSessionInUrl: true,
            flowType: "pkce",
          },
        });
        var sessionRes = await client.auth.getSession();
        var session = sessionRes && sessionRes.data ? sessionRes.data.session : null;
        user = session ? session.user : null;

        if (!authBound) {
          authBound = true;
          client.auth.onAuthStateChange(function (event, nextSession) {
            var previous = user;
            user = nextSession ? nextSession.user : null;
            if (event === "SIGNED_IN" && (!previous || previous.id !== (user && user.id))) {
              emit({ type: "signed-in", user: user });
            } else if (event === "SIGNED_OUT") {
              emit({ type: "signed-out" });
            } else {
              emit({ type: "auth", event: event, user: user });
            }
          });
        }

        emit({ type: "ready", ready: true, user: user, source: config.source });
        return { ready: true, user: user, source: config.source };
      } catch (e) {
        client = null;
        emit({ type: "unconfigured", reason: "init", error: e });
        return { ready: false, user: null, source: config.source };
      }
    })();
    return initPromise;
  }

  function resetClient() {
    clearTimeout(saveTimer);
    client = null;
    user = null;
    initPromise = null;
    authBound = false;
  }

  async function setConfig(url, key) {
    url = String(url || "").trim().replace(/\/$/, "");
    key = String(key || "").trim();
    if (!/^https?:\/\/\S+$/i.test(url) || key.length < 20) {
      return { ready: false, error: new Error("URL o anon key no válidas") };
    }
    try {
      var probe = await fetch(url + "/auth/v1/settings", {
        headers: { apikey: key, Authorization: "Bearer " + key },
      });
      if (probe.status === 401 || probe.status === 403) {
        return { ready: false, error: new Error("La anon key no pertenece a ese proyecto.") };
      }
      if (!probe.ok) {
        return { ready: false, error: new Error("Supabase respondió " + probe.status + ". Revisa la URL.") };
      }
    } catch (e) {
      return { ready: false, error: new Error("No se pudo contactar con esa URL de Supabase.") };
    }
    saveLocalConfig({ supabaseUrl: url, supabaseAnonKey: key, googleScopes: "" });
    resetClient();
    return init();
  }

  async function clearConfig() {
    clearLocalConfig();
    resetClient();
    return init();
  }

  function isConfigured() { return Boolean(client); }
  function getUser() { return user; }

  function getConfig() {
    return {
      url: config.url,
      googleEnabled: config.googleEnabled,
      googleScopes: config.googleScopes,
      source: config.source,
    };
  }

  async function signInWithGoogle() {
    if (!client) return { error: new Error("Supabase no configurado") };
    var options = {
      redirectTo: location.origin + location.pathname,
      queryParams: { prompt: "select_account" },
    };
    if (config.googleScopes) options.scopes = config.googleScopes;
    var res = await client.auth.signInWithOAuth({ provider: "google", options: options });
    if (res && res.error) emit({ type: "error", error: res.error });
    return res;
  }

  async function signInWithEmail(email) {
    if (!client) return { error: new Error("Supabase no configurado") };
    var res = await client.auth.signInWithOtp({
      email: String(email || "").trim(),
      options: { emailRedirectTo: location.origin + location.pathname },
    });
    if (res && res.error) emit({ type: "error", error: res.error });
    return res;
  }

  async function signOut() {
    if (!client) return { error: null };
    return client.auth.signOut();
  }

  async function getProviderToken() {
    if (!client) return "";
    var res = await client.auth.getSession();
    var session = res && res.data ? res.data.session : null;
    return session ? session.provider_token || "" : "";
  }

  async function getAccessToken() {
    if (!client) return "";
    var res = await client.auth.getSession();
    var session = res && res.data ? res.data.session : null;
    return session ? session.access_token || "" : "";
  }

  async function loadState() {
    if (!client || !user) return null;
    var res = await client.from(TABLE).select("data").eq("user_id", user.id).maybeSingle();
    if (res.error) throw res.error;
    return res.data ? res.data.data : null;
  }

  function snapshot(state) {
    var data = JSON.parse(JSON.stringify(state));
    delete data._radarScanning;
    if (Array.isArray(data.routines)) {
      data.routines.forEach(function (r) { delete r.running; });
    }
    return data;
  }

  async function saveState(state) {
    if (!client || !user) return null;
    var res = await client.from(TABLE).upsert(
      { user_id: user.id, data: snapshot(state), updated_at: new Date().toISOString() },
      { onConflict: "user_id" }
    );
    if (res.error) throw res.error;
    return true;
  }

  function scheduleSave(state) {
    if (!client || !user) return;
    clearTimeout(saveTimer);
    emit({ type: "saving" });
    saveTimer = setTimeout(function () {
      saveState(state)
        .then(function () { emit({ type: "saved" }); })
        .catch(function (err) { emit({ type: "error", error: err }); });
    }, 900);
  }

  async function syncNow(state) {
    if (!client || !user) return false;
    clearTimeout(saveTimer);
    emit({ type: "saving" });
    try {
      await saveState(state);
      emit({ type: "saved" });
      return true;
    } catch (err) {
      emit({ type: "error", error: err });
      throw err;
    }
  }

  window.GiallproCloud = {
    init: init,
    on: on,
    isConfigured: isConfigured,
    getUser: getUser,
    getConfig: getConfig,
    setConfig: setConfig,
    clearConfig: clearConfig,
    signInWithGoogle: signInWithGoogle,
    signInWithEmail: signInWithEmail,
    signOut: signOut,
    getProviderToken: getProviderToken,
    getAccessToken: getAccessToken,
    loadState: loadState,
    saveState: saveState,
    scheduleSave: scheduleSave,
    syncNow: syncNow,
  };
})();
