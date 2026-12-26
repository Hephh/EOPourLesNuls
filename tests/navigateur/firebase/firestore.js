/* Faux Firestore en mémoire (gardé dans sessionStorage) : sous-ensemble des fonctions utilisées par compte.js. */
const M = window.__MOCK__ || {};
class Timestamp {
  constructor(s, n = 0) {
    this.seconds = s;
    this.nanoseconds = n;
  }
  toMillis() {
    return this.seconds * 1000 + this.nanoseconds / 1e6;
  }
  toDate() {
    return new Date(this.toMillis());
  }
  static fromMillis(m) {
    return new Timestamp(Math.floor(m / 1000), Math.round((m % 1000) * 1e6));
  }
  static fromDate(d) {
    return Timestamp.fromMillis(+d);
  }
  static now() {
    return Timestamp.fromMillis(Date.now());
  }
}
const enc = (v) =>
  JSON.stringify(v, function (k, x) {
    const y = this[k];
    return y instanceof Timestamp ? { __ts: y.toMillis() } : x;
  });
const dec = (t) => JSON.parse(t, (k, x) => (x && typeof x === "object" && "__ts" in x ? Timestamp.fromMillis(x.__ts) : x));
let DB;
try {
  DB = dec(sessionStorage.getItem("mock-db") || "null");
} catch {}
DB ||= dec(JSON.stringify(M.db || {}));
const sauver = () => {
  try {
    sessionStorage.setItem("mock-db", enc(DB));
  } catch {}
};
window.__DB__ = () => DB;
const attente = () => new Promise((r) => setTimeout(r, M.delaiDb ?? 25));
const uidCourant = () => {
  try {
    const x = JSON.parse(sessionStorage.getItem("mock-auth") || "null");
    return x ? x.uid : sessionStorage.getItem("mock-auth") === null && M.user ? M.user.uid : null;
  } catch {
    return null;
  }
};
const ADMIN = "2WA3n1y7a0O103qDwYrqB5y2nTp2";
const refuse = () => Object.assign(new Error("Missing or insufficient permissions."), { code: "permission-denied" });
const permis = (chemin, liste) => {
  const uid = uidCourant();
  if (uid === ADMIN) return true;
  if (!uid) return chemin === "site/maintenance";
  if (/^(users|comptes)$/.test(chemin.split("/")[0])) return !liste && chemin.split("/")[1] === uid;
  if (/^(acces-mdp|envois)/.test(chemin)) return false;
  if (/^premium|^videos/.test(chemin)) return !!(DB["comptes/" + uid] || {}).premium;
  return true;
};
export { Timestamp };
export class Bytes {
  static fromUint8Array(a) {
    return { toUint8Array: () => a };
  }
}
export class FieldPath {
  constructor(...s) {
    this.s = s;
  }
}
const SENT = (t, v) => ({ __s: t, v });
export const serverTimestamp = () => SENT("ts"),
  deleteField = () => SENT("del"),
  arrayUnion = (...v) => SENT("union", v),
  arrayRemove = (...v) => SENT("rem", v),
  increment = (n) => SENT("inc", n);
export function getFirestore() {
  return {};
}
export function doc(a, ...s) {
  if (a && a.__col)
    return {
      __doc: true,
      id: s[0] || Math.random().toString(36).slice(2, 14) + Math.random().toString(36).slice(2, 10),
      get path() {
        return a.path + "/" + this.id;
      },
    };
  const p = s.join("/");
  return { __doc: true, id: p.split("/").pop(), path: p };
}
export function collection(db, ...s) {
  return { __col: true, path: s.join("/") };
}
export const where = (c, o, v) => ({ t: "where", c, o, v }),
  orderBy = (c, d = "asc") => ({ t: "order", c, d }),
  limit = (n) => ({ t: "limit", n }),
  startAfter = (...v) => ({ t: "after", v });
export function query(c, ...k) {
  return { __q: true, path: c.path, k: [...(c.k || []), ...k] };
}
const instantane = (p) => {
  const d = DB[p];
  return {
    id: p.split("/").pop(),
    ref: { __doc: true, id: p.split("/").pop(), path: p },
    exists: () => d !== undefined,
    data: () => (d === undefined ? undefined : dec(enc(d))),
    get: (c) => (d || {})[c],
    metadata: { fromCache: false, hasPendingWrites: false },
  };
};
const num = (x) => (x instanceof Timestamp ? x.toMillis() : x instanceof Date ? +x : x);
function lireListe(q) {
  const n = q.path.split("/").length + 1;
  let l = Object.keys(DB)
    .filter((p) => p.startsWith(q.path + "/") && p.split("/").length === n)
    .map(instantane);
  for (const k of q.k || []) {
    if (k.t === "where")
      l = l.filter((s) => {
        const a = num(s.get(k.c)),
          b = num(k.v);
        return k.o === "=="
          ? a === b
          : k.o === ">"
            ? a > b
            : k.o === ">="
              ? a >= b
              : k.o === "<"
                ? a < b
                : k.o === "<="
                  ? a <= b
                  : k.o === "in"
                    ? k.v.includes(a)
                    : k.o === "!="
                      ? a !== b
                      : true;
      });
    if (k.t === "order")
      l.sort((x, y) => {
        const a = num(x.get(k.c)),
          b = num(y.get(k.c));
        return (a > b ? 1 : a < b ? -1 : 0) * (k.d === "desc" ? -1 : 1);
      });
    if (k.t === "limit") l = l.slice(0, k.n);
  }
  return { docs: l, size: l.length, empty: !l.length, forEach: (f) => l.forEach(f), docChanges: () => [], metadata: { fromCache: false, hasPendingWrites: false } };
}
const resoudre = (v, avant) => {
  if (v && v.__s)
    return v.__s === "ts"
      ? Timestamp.now()
      : v.__s === "del"
        ? undefined
        : v.__s === "union"
          ? [...(avant || []), ...v.v.filter((x) => !(avant || []).some((y) => enc(y) === enc(x)))]
          : v.__s === "rem"
            ? (avant || []).filter((x) => !v.v.some((y) => enc(y) === enc(x)))
            : (avant || 0) + v.v;
  if (Array.isArray(v)) return v.map((x) => resoudre(x));
  if (v instanceof Timestamp) return v;
  if (v instanceof Date) return Timestamp.fromDate(v);
  if (v && typeof v === "object") {
    const r = {};
    for (const [k, x] of Object.entries(v)) {
      const y = resoudre(x, (avant || {})[k]);
      if (y !== undefined) r[k] = y;
    }
    return r;
  }
  return v;
};
const ecoutes = new Set();
const prevenir = () => {
  sauver();
  for (const e of ecoutes) e();
};
export async function getDoc(r) {
  await attente();
  if (M.horsLigneDb) throw Object.assign(new Error("offline"), { code: "unavailable" });
  if (!permis(r.path)) throw refuse();
  return instantane(r.path);
}
export const getDocFromServer = getDoc;
export async function getDocs(q) {
  await attente();
  if (!permis(q.path, true)) throw refuse();
  return lireListe(q);
}
export const getDocsFromServer = getDocs;
export async function getCountFromServer(q) {
  await attente();
  const n = lireListe(q).size;
  return { data: () => ({ count: n }) };
}
const refusMembre = (r) => {
  let x = M.refusMembre;
  try {
    x = sessionStorage.getItem("mock-refus") || x;
  } catch {}
  if (x && x !== "non" && /^users\//.test(r.path)) throw Object.assign(new Error("too many index entries for entity"), { code: x });
};
export async function setDoc(r, d, o = {}) {
  await attente();
  refusMembre(r);
  const a = DB[r.path];
  const fusion = (x, y) => {
    const z = { ...(x || {}) };
    for (const [k, v] of Object.entries(y)) {
      if (v && v.__s === "del") delete z[k];
      else if (v && typeof v === "object" && !v.__s && !Array.isArray(v) && !(v instanceof Timestamp) && !(v instanceof Date)) z[k] = fusion(z[k], v);
      else z[k] = resoudre(v, z[k]);
    }
    return z;
  };
  DB[r.path] = o.merge ? fusion(a, d) : resoudre(d);
  prevenir();
}
export async function updateDoc(r, ...args) {
  await attente();
  refusMembre(r);
  const d = DB[r.path];
  if (!d) throw Object.assign(new Error("not found"), { code: "not-found" });
  const paires =
    args.length === 1
      ? Object.entries(args[0]).map(([k, v]) => [k.split("."), v])
      : args.reduce((l, x, i) => (i % 2 ? (l[l.length - 1].push(x), l) : (l.push([x instanceof FieldPath ? x.s : String(x).split(".")]), l)), []);
  for (const [c, v] of paires) {
    let o = d;
    for (const k of c.slice(0, -1)) o = o[k] = o[k] && typeof o[k] === "object" ? o[k] : {};
    const k = c[c.length - 1],
      x = resoudre(v, o[k]);
    if (x === undefined) delete o[k];
    else o[k] = x;
  }
  prevenir();
}
export async function deleteDoc(r) {
  await attente();
  delete DB[r.path];
  prevenir();
}
export async function addDoc(c, d) {
  const r = doc(c);
  await setDoc(r, d);
  return r;
}
export function writeBatch() {
  const l = [];
  const b = {
    set: (...a) => (l.push(() => setDoc(...a)), b),
    update: (...a) => (l.push(() => updateDoc(...a)), b),
    delete: (a) => (l.push(() => deleteDoc(a)), b),
    commit: async () => {
      for (const f of l) await f();
    },
  };
  return b;
}
export async function runTransaction(db, f) {
  return f({
    get: getDoc,
    set: (...a) => {
      setDoc(...a);
    },
    update: (...a) => {
      updateDoc(...a);
    },
    delete: (a) => {
      deleteDoc(a);
    },
  });
}
export function onSnapshot(r, a, b, c) {
  const opt = typeof a === "object" && a && !a.next;
  const cb = opt ? b : typeof a === "function" ? a : a.next,
    er = opt ? c : b;
  const f = () => {
    if (!permis(r.path, !r.__doc)) {
      er && er(refuse());
      return;
    }
    cb(r.__doc ? instantane(r.path) : { ...lireListe(r), metadata: { fromCache: false, hasPendingWrites: false } });
  };
  setTimeout(f, M.delaiDb ?? 25);
  ecoutes.add(f);
  return () => ecoutes.delete(f);
}
