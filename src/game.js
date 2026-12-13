const labels = [
  "Einsen",
  "Zweien",
  "Dreien",
  "Vieren",
  "Fünfen",
  "Sechsen",
  "Dreierpasch",
  "Viererpasch",
  "Volles Haus",
  "Kleine Straße",
  "Große Straße",
  "Fünferpasch",
  "Chance",
];
const sum = (a) => a.reduce((s, n) => s + n, 0),
  upper = (p) => sum(p.s.slice(0, 6)),
  bonus = (p) => (upper(p) >= 63 ? 35 : 0),
  total = (p) => sum(p.s) + bonus(p);
function points(d) {
  const counts = [1, 2, 3, 4, 5, 6].map((v) => d.filter((x) => x === v).length),
    m = Math.max(...counts),
    all = sum(d);
  const run = Math.max(
    ...counts
      .map((n) => (n ? "x" : " "))
      .join("")
      .split(" ")
      .map((s) => s.length),
  );
  return [
    ...counts.map((n, i) => n * (i + 1)),
    m >= 3 ? all : 0,
    m >= 4 ? all : 0,
    m === 3 && counts.includes(2) ? 25 : 0,
    run >= 4 ? 30 : 0,
    run === 5 ? 40 : 0,
    m === 5 ? 50 : 0,
    all,
  ];
}
function player(name, id) {
  return { name, id, s: Array(13).fill(null) };
}
function fresh(name, me) {
  return {
    p: [player(name, me)],
    phase: "lobby",
    turn: 0,
    rev: 0,
    d: [],
    held: [],
    rolls: 0,
  };
}
function roll() {
  let a = new Uint8Array(1);
  do {
    crypto.getRandomValues(a);
  } while (a[0] >= 252);
  return (a[0] % 6) + 1;
}
function move(s, id, type, i) {
  const current = () => s.p[s.turn % s.p.length];
  if (s.phase !== "game" || current().id !== id) return;
  if (type === "roll" && s.rolls < 3 && s.held.length < 5) {
    s.d = Array.from({ length: 5 }, (_, k) =>
      s.held.includes(k) ? s.d[k] : roll(),
    );
    s.rolls++;
  } else if (
    type === "hold" &&
    s.rolls &&
    s.rolls < 3 &&
    Number.isInteger(i) &&
    i >= 0 &&
    i < 5
  ) {
    s.held = s.held.includes(i)
      ? s.held.filter((k) => k !== i)
      : s.held.concat(i);
  } else if (
    type === "score" &&
    s.rolls &&
    Number.isInteger(i) &&
    current().s[i] === null
  ) {
    current().s[i] = points(s.d)[i];
    s.turn++;
    s.rolls = 0;
    s.d = [];
    s.held = [];
    if (s.turn === 13 * s.p.length) s.phase = "end";
  } else return;
  s.rev++;
  return true;
}
export { player, fresh, move, labels, upper, bonus, total, points };
