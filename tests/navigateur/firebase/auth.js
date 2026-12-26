const S = () => {
  try {
    return JSON.parse(sessionStorage.getItem("mock-auth") || "null");
  } catch {
    return null;
  }
};
const M = window.__MOCK__ || {};
let u = S();
if (u === null && sessionStorage.getItem("mock-auth") === null) u = M.user || null;
const abonnes = new Set();
let demarre = false;
const habiller = (x) =>
  x && {
    ...x,
    metadata: { creationTime: x.creationTime || "Mon, 07 Sep 2026 08:00:00 GMT" },
    providerData: [{ providerId: x.google ? "google.com" : "password" }],
    getIdToken: async () => "jeton",
  };
const poser = (x) => {
  u = x;
  sessionStorage.setItem("mock-auth", JSON.stringify(x));
  auth.currentUser = habiller(x);
  for (const cb of abonnes) cb(auth.currentUser);
};
const auth = { currentUser: null, languageCode: "fr" };
export function getAuth() {
  return auth;
}
export function initializeAuth() {
  return { currentUser: null };
}
export const inMemoryPersistence = {},
  browserPopupRedirectResolver = {};
export function onAuthStateChanged(a, cb) {
  abonnes.add(cb);
  setTimeout(() => {
    auth.currentUser = habiller(u);
    cb(auth.currentUser);
  }, M.delaiAuth ?? 30);
  return () => abonnes.delete(cb);
}
export class GoogleAuthProvider {
  setCustomParameters() {}
  addScope() {}
  static credential() {
    return {};
  }
  static credentialFromResult() {
    return { accessToken: "x" };
  }
}
export class EmailAuthProvider {
  static credential(e, m) {
    return { e, m };
  }
}
const err = (c) => Object.assign(new Error(c), { code: c });
export async function signInWithPopup() {
  if (M.erreurAuth) throw err(M.erreurAuth);
  poser(M.userGoogle || M.membre);
  return { user: auth.currentUser };
}
export async function signInWithCredential() {
  return signInWithPopup();
}
export async function signInWithEmailAndPassword(a, e, m) {
  await new Promise((r) => setTimeout(r, 300));
  if (M.erreurAuth) throw err(M.erreurAuth);
  if (m === "faux") throw err("auth/invalid-credential");
  poser(M.membre);
  return { user: auth.currentUser };
}
export async function createUserWithEmailAndPassword(a, e, m) {
  if (a === auth) {
    poser({ uid: "nouveau000000000001", email: e, displayName: null });
    return { user: auth.currentUser };
  }
  return { user: { uid: "cree" + Date.now(), email: e } };
}
export async function updateProfile(x, o) {
  if (o.displayName) x.displayName = o.displayName;
}
export async function signOut() {
  poser(null);
  sessionStorage.setItem("mock-auth", "null");
}
export async function sendPasswordResetEmail() {}
export async function reauthenticateWithCredential() {}
export async function reauthenticateWithPopup() {}
export async function updatePassword() {}
export async function deleteUser() {
  poser(null);
}
