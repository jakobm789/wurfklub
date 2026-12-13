import { fresh, player, move as play } from "./game.js";
const hex = (a) =>
    Array.from(new Uint8Array(a), (b) => b.toString(16).padStart(2, "0")).join(
      "",
    ),
  random = () => hex(crypto.getRandomValues(new Uint8Array(16)));
const enc = new TextEncoder(),
  hash = async (s) => hex(await crypto.subtle.digest("SHA-256", enc.encode(s)));

export function session(update) {
  let room = location.hash.slice(1),
    key,
    warning = "",
    timer;
  let state,
    host = false,
    local = false,
    client,
    secret,
    topic,
    me,
    token,
    myName,
    peers = {},
    last = 0,
    online = false;

  function render() {
    update({ s: state, host, local, me, online, warning, here });
  }
  function note(t) {
    warning = t;
    render();
  }
  async function login(name, pin, offline) {
    if (
      (await hash(pin)) !==
      "499bc7df9d8873c1c38e6898177c343b2a34d2eb43178a9eb4efcb993366c8cd"
    )
      return "Der Tischcode stimmt nicht.";
    localStorage.setItem("wurf-name", name);
    if (!offline && !room) {
      room = random();
      history.replaceState(null, "", "#" + room);
      localStorage.setItem("wurf-" + room + "-host", "1");
    }
    key = "wurf-" + room;
    myName = name;
    local = offline;
    host = local || !!localStorage.getItem(key + "-host");
    token = localStorage.getItem(key + "-token") || random();
    localStorage.setItem(key + "-token", token);
    me = await hash(token);
    if (host) {
      state =
        (!local && JSON.parse(localStorage.getItem(key))) || fresh(name, me);
      state.p[0].name = name;
      render();
    }
    render();
    if (local) return;
    topic = "wurfklub/v1/" + (await hash(room));
    secret = await crypto.subtle.importKey(
      "raw",
      enc.encode((await hash(room + pin)).slice(0, 32)),
      "AES-GCM",
      false,
      ["encrypt", "decrypt"],
    );

    try {
      const mqtt = await import("mqtt");
      connect(mqtt.default || mqtt);
    } catch {
      note("Verbindung konnte nicht geladen werden. Bitte neu laden.");
    }
  }
  async function send(data) {
    if (!client?.connected) return;
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const body = await crypto.subtle.encrypt(
      { name: "AES-GCM", iv },
      secret,
      enc.encode(JSON.stringify(data)),
    );
    client.publish(
      topic + (host ? "/table" : "/play"),
      new Uint8Array([...iv, ...new Uint8Array(body)]),
      { qos: 1 },
    );
  }
  function sync() {
    if (local) return;
    if (host) {
      localStorage.setItem(key, JSON.stringify(state));
      send({ state, live: state.p.map((p) => here(p.id)) });
    } else send({ token, name: myName, type: "join" });
  }
  function here(id) {
    return local || id === me || Date.now() - peers[id] < 16000;
  }
  async function receive(_, bytes) {
    try {
      const clear = await crypto.subtle.decrypt(
        { name: "AES-GCM", iv: bytes.slice(0, 12) },
        secret,
        bytes.slice(12),
      );
      const m = JSON.parse(new TextDecoder().decode(clear));
      if (host) {
        const id = await hash(m.token),
          known = state.p.some((p) => p.id === id);
        if (!known) {
          if (m.type !== "join") return;
          if (state.phase !== "lobby" || state.p.length >= 8)
            return send({
              error: "Dieser Tisch ist voll oder die Partie läuft bereits.",
              id,
            });
          if (!valid(m.name))
            return send({
              error: "Name bereits vergeben oder ungültig. Bitte neu laden.",
              id,
            });
          state.p.push(player(m.name, id));
          state.rev++;
        }
        const back = !here(id);
        peers[id] = Date.now();
        if (m.type === "join") {
          if (back || !known) render();
          sync();
        } else if (state.rev === m.rev) move(id, m.type, m.i);
      } else {
        if (m.error && m.id === me) return note(m.error);
        if (
          !m.state ||
          !m.state.p.some((p) => p.id === me) ||
          (state && m.state.rev < state.rev)
        )
          return;
        last = Date.now();
        warning = "";
        online = true;
        state = m.state;
        state.p.forEach((p, i) => (peers[p.id] = m.live[i] ? last : 0));
        render();
      }
    } catch {}
  }
  function connect(mqtt) {
    client = mqtt.connect(
      import.meta.env.VITE_BROKER || "wss://broker.emqx.io:8084/mqtt",
      { reconnectPeriod: 2500, connectTimeout: 10000 },
    );
    client.on("message", receive);
    client.on("connect", () =>
      client.subscribe(
        topic + (host ? "/play" : "/table"),
        { qos: 1 },
        (err) => {
          if (err) return note("Tisch nicht erreichbar.");
          online = host;
          note("");
          if (host) render();
          sync();
        },
      ),
    );
    client.on("offline", () => {
      online = false;
      note("Verbindung unterbrochen. Neuer Versuch …");
      if (state) render();
    });
    timer = setInterval(() => {
      if (!host && Date.now() - last > 16000) {
        online = false;
        note("Warte auf den Gastgeber …");
        if (state) render();
      }
      if (host && state.phase === "lobby") render();
      sync();
    }, 5000);
  }
  function valid(n) {
    return (
      typeof n === "string" &&
      n.trim() &&
      n.length <= 16 &&
      !state.p.some((p) => p.name.toLowerCase() === n.toLowerCase())
    );
  }
  function start() {
    if (!host || state.p.length < 2) return;
    state.p.forEach((p) => p.s.fill(null));
    Object.assign(state, { phase: "game", turn: 0, d: [], held: [], rolls: 0 });
    commit();
  }
  function commit() {
    state.rev++;
    render();
    sync();
  }
  function act(type, i) {
    if (local || host) move(local ? current().id : me, type, i);
    else send({ type, i, token, rev: state.rev });
  }
  function current() {
    return state.p[state.turn % state.p.length];
  }

  function move(id, type, i) {
    if (play(state, id, type, i)) {
      render();
      sync();
    }
  }
  function add(name) {
    if (!local || !valid(name) || state.p.length >= 8) return false;
    state.p.push(player(name, random()));
    commit();
    return true;
  }
  function remove(id) {
    if (!host || state.phase !== "lobby" || id === me) return;
    state.p = state.p.filter((p) => p.id !== id);
    commit();
  }
  return {
    login,
    act,
    start,
    add,
    remove,
    stop: () => {
      clearInterval(timer);
      client?.end(true);
    },
  };
}
