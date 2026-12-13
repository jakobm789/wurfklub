import React, { useState, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  Dice5,
  Dices,
  BookOpen,
  AudioLines,
  VolumeX,
  Users,
  ArrowRight,
  LockKeyhole,
  UserRound,
  Link2,
  Check,
  X,
  Globe2,
  Smartphone,
  Crown,
  LogOut,
  Trophy,
  Plus,
  Clock3,
  Star,
} from "lucide-react";
import "@fontsource-variable/nunito";
import "@fontsource-variable/fredoka";
import "./style.css";
import { Friends, Hills, Buddy } from "./Art";
import { session } from "./session";
import { labels, points, bonus, total, upper } from "./game";

let ctx;
function sound(tones) {
  if (!ctx || ctx.state !== "running") return;
  tones.forEach((f, i) => {
    const osc = ctx.createOscillator(),
      gain = ctx.createGain(),
      t = ctx.currentTime + i * 0.078;
    osc.frequency.value = f;
    gain.gain.setValueAtTime(0.055, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.23);
  });
}
function Gate({ api }) {
  const invited = !!location.hash;
  const [local, setLocal] = useState(false),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault();
    const { name, pin } = Object.fromEntries(new FormData(e.target));
    if (!name.trim()) return setError("Bitte gib einen Namen ein.");
    setBusy(true);
    try {
      setError(await api.login(name.trim(), pin, local));
    } catch {
      setError(
        "Bitte öffne die Seite über HTTPS und erlaube den Browserspeicher.",
      );
    }
    setBusy(false);
  }
  return (
    <div className="landing enter">
      <section className="intro">
        <h1>
          Auf die Würfel,
          <br />
          fertig, <em>los!</em>
        </h1>
        <Friends />
        <div className="facts">
          <span>
            <Users />
            2–8 Spieler
          </span>
          <i />
          <span>
            <Clock3 />
            20–40 Min.
          </span>
          <i />
          <span>
            <Dices />
            13 Runden
          </span>
        </div>
      </section>
      <form className="card gate" onSubmit={submit}>
        <h2>{invited ? "Dein Platz ist frei!" : "Spiel starten"}</h2>
        <p>
          {invited
            ? "Melde dich mit dem Tischcode an."
            : "Wie möchtest du spielen?"}
        </p>
        {!invited && (
          <div className="switch">
            {["Online", "Lokal"].map((m, i) => (
              <button
                type="button"
                key={m}
                aria-pressed={local === !!i}
                onClick={() => setLocal(!!i)}
              >
                {i ? <Smartphone /> : <Globe2 />}
                {m}
              </button>
            ))}
          </div>
        )}
        <label>
          Dein Name
          <div className="field">
            <UserRound />
            <input
              name="name"
              autoComplete="nickname"
              defaultValue={localStorage.getItem("wurf-name") || ""}
              maxLength="16"
              required
              placeholder="Spitzname eingeben"
            />
          </div>
        </label>
        <label>
          Tischcode
          <div className="field">
            <LockKeyhole />
            <input
              type="password"
              name="pin"
              inputMode="numeric"
              pattern="[0-9]{4}"
              maxLength="4"
              required
              placeholder="4-stelliger Code"
            />
          </div>
        </label>
        {error && <p role="alert">{error}</p>}
        <button className="cta" disabled={busy}>
          {invited
            ? "Zum Tisch"
            : local
              ? "Spieler hinzufügen"
              : "Tisch erstellen"}
          <ArrowRight />
        </button>
        <small>
          {local
            ? "Ihr spielt zusammen an diesem Gerät."
            : invited
              ? "Der Gastgeber startet die Partie."
              : "Lade Freunde anschließend per Link ein."}
        </small>
      </form>
    </div>
  );
}
function Invite() {
  const [copied, set] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(location.href);
      set(true);
      setTimeout(() => set(false), 2200);
    } catch {
      prompt("Einladungslink kopieren", location.href);
    }
  }
  return (
    <button className="soft" onClick={copy}>
      {copied ? <Check /> : <Link2 />}
      {copied ? "Link kopiert!" : "Einladungslink kopieren"}
    </button>
  );
}
function Lobby({ view: { s, host, here, local, online }, api }) {
  const [error, set] = useState("");
  function add(e) {
    e.preventDefault();
    const n = e.target.elements.friend;
    if (api.add(n.value.trim())) {
      n.value = "";
      set("");
      n.focus();
    } else set("Bitte wähle einen anderen Namen.");
  }
  return (
    <div className="card compact enter">
      <h2>Am Spieltisch</h2>
      <p>{s.p.length} von 8 Plätzen belegt</p>
      {s.p.map((p, i) => (
        <div className="seat" key={p.id}>
          <Avatar p={p} i={i} />
          <b>{p.name}</b>
          {!local && (i === 0 ? <Crown /> : here(p.id) ? <Check /> : "Offline")}
          {host && i > 0 && (local || !here(p.id)) && (
            <button
              aria-label="Platz entfernen"
              onClick={() => api.remove(p.id)}
            >
              <X />
            </button>
          )}
        </div>
      ))}
      {local ? (
        s.p.length < 8 && (
          <form className="field" onSubmit={add}>
            <UserRound />
            <input
              name="friend"
              placeholder="Weiterer Name"
              maxLength="16"
              required
            />
            <button aria-label="Hinzufügen">
              <Plus />
            </button>
          </form>
        )
      ) : (
        <>
          <Invite />
          <p>
            Teilt den Tischcode separat. Der Gastgeber lässt den Tab geöffnet.
          </p>
        </>
      )}
      {error && <p role="alert">{error}</p>}
      {host ? (
        <button
          className="cta"
          disabled={
            s.p.length < 2 ||
            (!local && !online) ||
            s.p.some((p) => !here(p.id))
          }
          onClick={api.start}
        >
          Los geht’s <ArrowRight />
        </button>
      ) : (
        <p>Warte auf den Spielstart …</p>
      )}
    </div>
  );
}
function Avatar({ p, i }) {
  return (
    <span
      className="avatar"
      style={{
        background: [
          "#ffce55",
          "#ff9481",
          "#9ee1c2",
          "#c6bbfa",
          "#95d3ef",
          "#ffb8d5",
          "#bfe485",
          "#ffc597",
        ][i],
      }}
    >
      {p.name.slice(0, 1).toUpperCase()}
    </span>
  );
}
function Pips({ n }) {
  return (
    <span className="pips">
      {["", "5", "19", "159", "1379", "13579", "134679"][n]
        .split("")
        .map((k) => (
          <i
            key={k}
            style={{ gridArea: Math.ceil(k / 3) + "/" + (((k - 1) % 3) + 1) }}
          />
        ))}
    </span>
  );
}
function Board({ view: { s, me, local, online, here }, api }) {
  const active = s.turn % s.p.length,
    who = s.p[active],
    mine = local || (online && who.id === me);
  const [busy, setBusy] = useState(false);
  const scroll = useRef(null);
  useEffect(() => {
    const box = scroll.current,
      cell = box.querySelectorAll("thead th")[active + 1];
    box.scrollLeft =
      cell.offsetLeft - box.offsetLeft - box.querySelector("th").offsetWidth;
    document
      .querySelector(".players .active")
      ?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [s.turn]);
  const values = points(s.d),
    special = values[11] > 0;
  const rollKey = s.turn + "-" + s.rolls;
  useEffect(() => {
    if (!s.rolls) return;
    sound(special ? [440, 554, 659, 880, 1108] : [290, 370, 470]);
    setBusy(true);
    let t = setTimeout(() => setBusy(false), 590);
    return () => clearTimeout(t);
  }, [rollKey]);
  const can = mine && !!s.rolls && !busy;
  function score(i) {
    if (values[i] || confirm(labels[i] + " wirklich streichen?")) {
      sound([554, 830]);
      api.act("score", i);
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  }
  return (
    <div className="play enter">
      <section className="left">
        <div className="players">
          {s.p.map((p, i) => (
            <div key={p.id} className={p === who ? "active" : ""}>
              <Avatar p={p} i={i} />
              <div>
                <b>{p.name}</b>
                <small>
                  {total(p)} P. {!here(p.id) && "· Offline"}
                </small>
              </div>
            </div>
          ))}
        </div>
        <div className="felt">
          <svg
            aria-hidden="true"
            key={rollKey}
            className="reaction"
            viewBox="-35 -30 195 190"
          >
            <g className={s.rolls ? "tumble" : ""}>
              <Buddy pink={special} />
            </g>
          </svg>
          <div className="round">
            Runde {Math.floor(s.turn / s.p.length) + 1} / 13
          </div>
          <h2 aria-live="polite">
            {special
              ? "Fünferpasch!"
              : mine && !local
                ? "Du bist dran!"
                : who.name + " ist dran"}
          </h2>
          <div className="throws">
            {[1, 2, 3].map((i) => (
              <i key={i} className={s.rolls >= i ? "lit" : ""} />
            ))}{" "}
            Wurf {s.rolls} von 3
          </div>
          <div className="dice">
            {(s.rolls ? s.d : [1, 2, 3, 4, 5]).map((v, i) => {
              const held = s.held.includes(i);
              return (
                <button
                  key={i}
                  aria-label={"Würfel " + (i + 1) + ", " + v}
                  aria-pressed={held}
                  className={held ? "held" : ""}
                  disabled={!can || s.rolls === 3}
                  onClick={() => {
                    sound([held ? 392 : 659]);
                    api.act("hold", i);
                  }}
                >
                  <span
                    key={held ? "fixed" : rollKey}
                    className={held || !s.rolls ? "face" : "face tumble"}
                    style={{ animationDelay: i * 35 + "ms" }}
                  >
                    <Pips n={v} />
                  </span>
                  {held && <LockKeyhole />}
                </button>
              );
            })}
          </div>
          {mine ? (
            <>
              {s.rolls < 3 && (
                <button
                  className="cta"
                  disabled={busy || s.held.length === 5}
                  onClick={() => api.act("roll")}
                >
                  <Dices />
                  {s.rolls ? "Noch mal würfeln" : "Würfeln"}
                </button>
              )}
              <p>
                {!s.rolls
                  ? "Drei Würfe, eine Wertung."
                  : s.rolls === 3
                    ? "Wähle jetzt eine Wertung."
                    : "Tippe Würfel zum Halten an oder wähle eine Wertung."}
              </p>
            </>
          ) : (
            <p>
              {here(who.id)
                ? "Du schaust live zu."
                : "Warte auf die Rückkehr …"}
            </p>
          )}
        </div>
      </section>
      <section className="card sheet">
        <h3>
          Wertungsblock <Star />
        </h3>
        <div className="scroll" ref={scroll}>
          <table>
            <thead>
              <tr>
                <th>Feld</th>
                {s.p.map((p) => (
                  <th key={p.id} className={who === p ? "focus" : ""}>
                    {p.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {labels.map((l, i) => (
                <React.Fragment key={l}>
                  <tr>
                    <th>
                      {i < 6 && <Pips n={i + 1} />}
                      {l}
                    </th>
                    {s.p.map((p) => (
                      <td key={p.id} className={p === who ? "focus" : ""}>
                        {p.s[i] ??
                          (can && p === who ? (
                            <button
                              aria-label={l + " " + values[i]}
                              className={values[i] ? "pick" : "skip"}
                              onClick={() => score(i)}
                            >
                              {values[i] || "×"}
                            </button>
                          ) : (
                            "·"
                          ))}
                      </td>
                    ))}
                  </tr>
                  {i === 5 && (
                    <tr className="summary">
                      <th>Bonus ab 63</th>
                      {s.p.map((p) => (
                        <td key={p.id}>
                          {bonus(p) ? "+35" : upper(p) + "/63"}
                        </td>
                      ))}
                    </tr>
                  )}
                </React.Fragment>
              ))}
              <tr className="summary">
                <th>Gesamt</th>
                {s.p.map((p) => (
                  <td key={p.id}>{total(p)}</td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
function End({ view: { s, host }, api }) {
  const rank = [...s.p].sort((a, b) => total(b) - total(a));
  useEffect(() => sound([392, 494, 587, 784, 988, 1175]), []);
  return (
    <div className="card compact enter">
      <div className="confetti">
        {Array.from({ length: 42 }, (_, i) => (
          <i
            key={i}
            style={{
              left: i * 2.43 + "%",
              animationDelay: (i % 7) * 0.17 + "s",
              background: ["#ff856d", "#ffbf3b", "#69bd99"][i % 3],
            }}
          />
        ))}
      </div>
      <Trophy size={50} />
      <h2>
        {rank
          .filter((p) => total(p) === total(rank[0]))
          .map((p) => p.name)
          .join(" & ")}{" "}
        ganz vorn!
      </h2>
      {rank.map((p) => (
        <div className="seat" key={p.id}>
          <Avatar p={p} i={s.p.indexOf(p)} />
          <b>{p.name}</b>
          {total(p)} Punkte
        </div>
      ))}
      {host && (
        <button className="cta" onClick={api.start}>
          Revanche <Dices />
        </button>
      )}
    </div>
  );
}
function App() {
  const [view, setView] = useState(null),
    [audio, setAudio] = useState(false);
  const [api] = useState(() => session(setView));
  const rules = useRef(null);
  function leave() {
    if (
      view?.s?.phase === "game" &&
      !confirm("Tisch verlassen? Als Gastgeber pausierst du die Partie.")
    )
      return;
    api.stop();
    location.replace(location.pathname);
    if (!location.hash) location.reload();
  }
  async function toggle() {
    ctx ??= new AudioContext();
    if (audio) await ctx.suspend();
    else {
      await ctx.resume();
      sound([440, 660]);
    }
    setAudio(!audio);
  }
  return (
    <>
      <Hills />
      <main>
        <header>
          <button className="logo" onClick={leave}>
            <Dice5 />
            Wurfklub
          </button>
          <nav>
            <button aria-label="Ton" aria-pressed={audio} onClick={toggle}>
              {audio ? <AudioLines /> : <VolumeX />}
            </button>
            <button
              onClick={() => rules.current.showModal()}
              aria-label="Regeln"
            >
              <BookOpen />
              <span>Regeln</span>
            </button>
            {view && (
              <button aria-label="Verlassen" onClick={leave}>
                <LogOut />
              </button>
            )}
          </nav>
        </header>
        {view?.warning && <div role="alert">{view.warning}</div>}
        {!view ? (
          <Gate api={api} />
        ) : !view.s ? (
          <div className="card compact">
            <Friends />
            <h2>Suche deinen Tisch …</h2>
            <p>Der Gastgeber muss online sein.</p>
            <button className="soft" onClick={() => location.reload()}>
              Erneut versuchen
            </button>
          </div>
        ) : (
          React.createElement(
            { lobby: Lobby, game: Board, end: End }[view.s.phase],
            { view, api },
          )
        )}
        <dialog ref={rules} className="card">
          <button
            className="close"
            aria-label="Schließen"
            onClick={() => rules.current.close()}
          >
            <X />
          </button>
          <h2>Spielregeln</h2>
          <p>
            Ihr spielt 13 Runden. Würfle bis zu dreimal und tippe Würfel an, um
            sie zu halten oder freizugeben. Trage nach einem beliebigen Wurf
            Punkte in ein freies Feld ein. Mit × streichst du es.
          </p>
          <b>Einsen bis Sechsen</b>
          <p>
            Nur passende Augen zählen. Ab 63 Punkten oben gibt es 35
            Bonuspunkte.
          </p>
          <b>Kombinationen</b>
          <p>
            Dreier- und Viererpasch zählen alle Augen bei mindestens drei bzw.
            vier gleichen Würfeln. Volles Haus (3 + 2) bringt 25, vier
            aufeinanderfolgende Zahlen 30, fünf in Folge 40. Fünf gleiche
            bringen 50. Chance zählt alle Augen. Keine Joker oder Zusatzboni.
          </p>
          <button className="cta" onClick={() => rules.current.close()}>
            Alles klar!
          </button>
        </dialog>
      </main>
    </>
  );
}
window.onhashchange = () => location.reload();
createRoot(document.getElementById("root")).render(<App />);
