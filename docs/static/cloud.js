/* giallpro · capa de nube con Supabase (Google OAuth + sincronización) */
(function () {
  "use strict";

  var TABLE = "giallpro_state";
  var client = null;
  var config = { url: "", anonKey: "", googleEnabled: false, googleScopes: "" };
  var user = null;
  var saveTimer = null;
  var listeners = [];

  function emit(evt) {
    listeners.forEach(function (fn) {
      try { fn(evt); } catch (e) { /* un listener roto no debe romper el resto */ }
    });
  }

  function on(fn) { if (typeof fn === "function") listeners.push(fn); }

  async function init() {
    try {
      var res = await fetch("/api/config", { cache: "no-store", headers: { Accept: "application/json" } });
      if (res.ok) {
        var data = await res.json();
        config.url = (data.supabaseUrl || "").trim();
        config.anonKey = (data.supabaseAnonKey || "").trim();
        config.googleEnabled = Boolean(data.googleEnabled);
        config.googleScopes = (data.googleScopes || "").trim();
      }
    } catch (e) { /* sin config: seguimos en local */ }

    if (!config.url || !config.anonKey) {
      emit({ type: "unconfigured", reason: "config" });
      return { ready: false, user: null };
    }
    if (!window.supabase || typeof window.supabase.createClient !== "function") {
      emit({ type: "unconfigured", reason: "lib" });
      return { ready: false, user: null };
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

      emit({ type: "ready", ready: true, user: user });
      return { ready: true, user: user };
    } catch (e) {
      client = null;
      emit({ type: "unconfigured", reason: "init", error: e });
      return { ready: false, user: null };
    }
  }

  function isConfigured() { return Boolean(client); }
  function getUser() { return user; }
  function getConfig() { return { url: config.url, googleEnabled: config.googleEnabled, googleScopes: config.googleScopes }; }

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
    signInWithGoogle: signInWithGoogle,
    signOut: signOut,
    getProviderToken: getProviderToken,
    loadState: loadState,
    saveState: saveState,
    scheduleSave: scheduleSave,
    syncNow: syncNow,
  };
})();
