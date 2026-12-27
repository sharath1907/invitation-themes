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
export const cardThemes = {
  cocktail: [
    { id: "stripes", name: "Indigo Waves", file: "indigo-waves.jpg" },
    { id: "silk", name: "Midnight Silk", file: "midnight-silk.jpeg" },
    { id: "trails", name: "Blue Light Trails", file: "blue-trails.jpeg" },
    { id: "cobalt", name: "Cobalt Mist", file: "sangeet-cobalt-3x.webp" },
    { id: "pastel", name: "Pearl Mosaic", file: "sangeet-pearl.png" },
    { id: "navy", name: "Navy Mosaic", file: "sangeet-mosaic.png" },
    { id: "blush", name: "Blush Mosaic", file: "cocktail-blush.png" },
    { id: "champagne", name: "Champagne Mosaic", file: "cocktail-champagne.jpeg" },
    { id: "disco", name: "Midnight Disco", file: "mirror-ball.png" },
  ],
  mehendi: [
    { id: "blossoms", name: "Pastel Blossoms", file: "mehendi-blossoms-3x.webp" },
    { id: "mist", name: "Lotus Mist", file: "lotus-mist.jpeg" },
    { id: "blue", name: "Blue Lilies", file: "mehendi-blue-lilies.png" },
    { id: "midnight", name: "Midnight Lilies", file: "mehendi-midnight-lilies.png" },
    { id: "watercolour", name: "Watercolour", file: "mehendi-watercolour.png" },
  ],
  muhurtham: [
    { id: "pond", name: "Lotus Pond", file: "lotus-pond-3x.webp" },
    { id: "lilies", name: "Pink Water Lilies", file: "pink-water-lilies.jpeg" },
    { id: "dusty-blue", name: "Dusty Blue", file: "muhurtham-dusty-blue.png" },
    { id: "pink", name: "Pink Lilies", file: "muhurtham-pink-lilies.png" },
    { id: "botanical", name: "Botanical", file: "muhurtham-botanical.png" },
    { id: "jasmine", name: "Jasmine", file: "muhurtham-jasmine.png" },
    { id: "lamp", name: "Nilavilakku", file: "muhurtham-nilavilakku.png" },
    { id: "sage", name: "Sage", file: "muhurtham-sage.png" },
    { id: "vibrant", name: "Vibrant", file: "muhurtham-vibrant.png" },
  ],
};
export type CardKey = keyof typeof cardThemes;
export const cardKeys = Object.keys(cardThemes) as CardKey[];

const defaultCardIds: Record<CardKey, string> = {
  cocktail: "silk",
  mehendi: "mist",
  muhurtham: "lilies",
};

export function cardTheme(key: CardKey, params: URLSearchParams, editing = false) {
  let id = params.get(key);
  if (editing && !id) {
    try { id = localStorage.getItem(draftKey + "." + key); } catch { /* URL-only preview */ }
  }
  return cardThemes[key].find(item => item.id === id) ?? cardThemes[key].find(item => item.id === defaultCardIds[key])!;
}
const defaultTheme = themes.find(theme => theme.id === "satin")!;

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
