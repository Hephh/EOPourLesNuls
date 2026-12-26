const apps = new Map();
export function initializeApp(c, nom = "[DEFAULT]") {
  const a = { name: nom, options: c };
  apps.set(nom, a);
  return a;
}
export function getApp(nom = "[DEFAULT]") {
  const a = apps.get(nom);
  if (!a) throw new Error("no app");
  return a;
}
export function getApps() {
  return [...apps.values()];
}
export async function deleteApp(a) {
  apps.delete(a.name);
}
