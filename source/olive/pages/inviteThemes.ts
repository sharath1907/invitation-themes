export const themes = [
  { id: "ivory", name: "Warm Ivory", file: "warm-ivory.jpeg", paper: "#eee5d5" },
];

const draftKey = "wedding.theme.draft";
export const cardThemes = {
  cocktail: [{ id: "olive", name: "Olive Branches", file: "olive-branches.jpeg" }],
  mehendi: [{ id: "banana", name: "Banana Leaves", file: "banana-leaves.jpeg" }],
  muhurtham: [{ id: "cream", name: "Cream Lilies", file: "cream-lilies.jpeg" }],
};
export type CardKey = keyof typeof cardThemes;
export const cardKeys = Object.keys(cardThemes) as CardKey[];

const defaultCardIds: Record<CardKey, string> = {
  cocktail: "olive",
  mehendi: "banana",
  muhurtham: "cream",
};

export function cardTheme(key: CardKey, params: URLSearchParams, editing = false) {
  let id = params.get(key);
  if (editing && !id) {
    try { id = localStorage.getItem(draftKey + "." + key); } catch { /* URL-only preview */ }
  }
  return cardThemes[key].find(item => item.id === id) ?? cardThemes[key].find(item => item.id === defaultCardIds[key])!;
}
const defaultTheme = themes.find(theme => theme.id === "ivory")!;

export function inviteTheme(params: URLSearchParams, editing = false) {
  let id = params.get("theme");
  if (editing && !id) {
    try { id = localStorage.getItem(draftKey); } catch { /* URL-only preview */ }
  }
  return themes.find(theme => theme.id === id) ?? defaultTheme;
}

export function saveDraftTheme(id: string, key?: CardKey) {
  try { localStorage.setItem(key ? draftKey + "." + key : draftKey, id); } catch { /* The URL still retains the choice. */ }
}
