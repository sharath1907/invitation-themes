export const themes = [
  { id: "prism", name: "Prism Light", file: "prism.jpeg", paper: "#f5f6fb" },
  { id: "satin", name: "Blue & Gold", file: "satin-3x.webp", paper: "#f6efdf" },
  { id: "indigo", name: "Indigo Waves", file: "indigo-waves.jpg", paper: "#f4ede3" },
  { id: "lotus", name: "Lotus Paper", file: "lotus-paper.jpeg", paper: "#edeee9" },
  { id: "mist", name: "Lotus Mist", file: "lotus-mist.jpeg", paper: "#edeae5" },
  { id: "floral", name: "Blush Floral", file: "blush-floral.jpeg", paper: "#fbf7ee" },
  { id: "waves", name: "Pastel Waves", file: "pastel-waves.jpeg", paper: "#faf0e5" },
  { id: "lilies", name: "Pink Water Lilies", file: "pink-water-lilies.jpeg", paper: "#fcf2f2" },
  { id: "garden", name: "Lotus Garden", file: "lotus-garden.png", paper: "#fff8ea" },
  { id: "blue", name: "Blue & Ivory", file: "blue-ivory-watercolour.png", paper: "#f2f6f7" },
];

const draftKey = import.meta.env.BASE_URL + "wedding.theme.draft";
const lotusArtwork = themes.filter(({id}) => id === "mist" || id === "lotus");
export const cardThemes = {
  cocktail: [{ id: "tide", name: "Blush Tide", file: "blush-tide.jpeg" }, ...lotusArtwork],
  mehendi: lotusArtwork,
  muhurtham: lotusArtwork,
};
export type CardKey = keyof typeof cardThemes;
export const cardKeys = Object.keys(cardThemes) as CardKey[];

const defaultCardIds: Record<CardKey, string> = {
  cocktail: "tide",
  mehendi: "mist",
  muhurtham: "lotus",
};

export function cardTheme(key: CardKey, params: URLSearchParams, editing = false) {
  let id = params.get(key);
  if (editing && !id) {
    try { id = localStorage.getItem(draftKey + "." + key); } catch { /* URL-only preview */ }
  }
  return cardThemes[key].find(item => item.id === id) ?? cardThemes[key].find(item => item.id === defaultCardIds[key])!;
}
const defaultTheme = themes.find(theme => theme.id === "lotus")!;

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
