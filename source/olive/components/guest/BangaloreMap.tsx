import { useState } from "react";
import { ArrowUpRight, Palette, Trophy, ChevronLeft, ChevronRight, Coffee, Footprints, IceCreamCone, Martini, Utensils, createLucideIcon, Gamepad2, Shuffle, type LucideIcon } from "lucide-react";
import "./BangaloreMap.css";

// Folded triangular dosa.
const Dosa = createLucideIcon("Dosa", [
  ["path", { d: "M2 18 10.8 4.7q.8-1.3 1.8 0L22 18q-8.5 3.4-20 0Z", key: "edge" }],
  ["path", { d: "M2 18l14.3-8.2M8 18.9l10.3-6.1", key: "fold" }],
]);

type PickLink = { name: string; href: string };
type Topic = { label: string; icon: LucideIcon; picks: PickLink[] };

function place(name: string, query = name): PickLink {
  return { name, href: "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(query + ", Bengaluru") };
}

const topics: Topic[] = [
  { label: "Breakfast", icon: Dosa, picks: [
    place("Bengaluru Cafe", "Bengaluru Cafe Jayanagar"),
    place("Malgudi Mylari Mane"),
  ] },
  { label: "Restaurants", icon: Utensils, picks: [
    place("Nāvu"),
    place("Wabi Sabi", "Wabi Sabi The Oberoi"),
    { name: "Pizza 4P’s", href: "https://www.google.com/maps/place/Pizza+4P%27s+Indiranagar/data=!4m7!3m6!1s0x3bae17320b4595d9:0x11e174808d27ae53!8m2!3d12.969934!4d77.6360874!16s%2Fg%2F11l2hnk492!19sChIJ2ZVFCzIXrjsRU64njYB04RE" },
    { name: "Smash Guys", href: "https://www.google.com/maps/place/Smash+Guys+-+Burger+Kitchen,+Sanjay+Nagar/data=!4m7!3m6!1s0x3bae1706730b287b:0xe911eb42faa8e251!8m2!3d13.0276328!4d77.5747291!16s%2Fg%2F11yvjs39lp!19sChIJeygLcwYXrjsRUeKo-kLrEek" },
    place("Shivaji Military Hotel"),
  ] },
  { label: "Drinks", icon: Martini, picks: [
    place("Dali & Gala"),
    place("Bar Doubble"),
    place("ZLB23"),
  ] },
  { label: "Ice cream", icon: IceCreamCone, picks: [
    { name: "Corner House Ice Creams", href: "https://www.google.com/maps/place/Corner+House+-+Seshadripuram/data=!4m7!3m6!1s0x3bae163bf14ee48b:0x2b43e11ad32c6370!8m2!3d12.988617!4d77.5770495!16s%2Fg%2F1tct_wgr!19sChIJi-RO8TsWrjsRcGMs0xrhQys" },
    { name: "Amadora", href: "https://www.google.com/maps/place/Amadora+Gourmet+Ice+Cream+%26+Sorbet/data=!4m7!3m6!1s0x3bae1711632fee8f:0x54ced136c2694df7!8m2!3d12.9719367!4d77.5960151!16s%2Fg%2F11f60mb_bb!19sChIJj-4vYxEXrjsR901pwjbRzlQ" },
  ] },
  { label: "Coffee & Matcha", icon: Coffee, picks: [
    place("The Brown Table", "The Brown Table Sadashivanagar"),
    { name: "Dyu Art Cafe", href: "https://www.google.com/maps/place/Dyu+Art+Cafe/@12.9373404,77.6176459,17z/data=!3m1!4b1!4m6!3m5!1s0x3bae144f0a0442f3:0x5cf634310edf27a8!8m2!3d12.9373404!4d77.6176459!16s%2Fg%2F1ydpv9q4x" },
    { name: "Maverick & Farmer Coffee (Halasuru)", href: "https://www.google.com/maps/place/Maverick+%26+Farmer+Coffee/@12.9811186,77.6141313,17z/data=!3m1!4b1!4m6!3m5!1s0x3bae17c01ffda98f:0xe7dc5960d063b9d1!8m2!3d12.9811186!4d77.6141313!16s%2Fg%2F11s0wybsnq" },
    { name: "Got Tea", href: "https://www.google.com/maps/place/Got+Tea+-+WTC/data=!4m7!3m6!1s0x3bae3dda131e5a5b:0x899ad78b72c43c80!8m2!3d13.015046!4d77.555987!16s%2Fg%2F11yt7c69tv!19sChIJW1oeE9o9rjsRgDzEcovXmok" },
    { name: "Sakura Matcha Bar", href: "https://www.google.com/maps/place/Sakura+Matcha+Bar/data=!4m7!3m6!1s0x3bae157f98f0ec51:0x57d33d61969ea66b!8m2!3d12.9664298!4d77.6125896!16s%2Fg%2F11y7kp2yrz!19sChIJUezwmH8VrjsRa6aelmE901c" },
    place("Turtle Matcha"),
  ] },
  { label: "Art", icon: Palette, picks: [
    place("Museum of Art & Photography", "Museum of Art & Photography Kasturba Road"),
    place("National Gallery of Modern Art"),
  ] },
  { label: "Sports", icon: Trophy, picks: [
    { name: "BFC at Kanteerava Stadium", href: "https://www.bengalurufc.com/" },
    { name: "RCB at Chinnaswamy Stadium", href: "https://www.iplt20.com/matches?status=fixtures" },
  ] },
  { label: "Activities", icon: Gamepad2, picks: [
    { name: "Go-karting at Torq", href: "https://torq03.com/go-karting/" },
    { name: "Rifle and Pistol Shooting Club (Koramangala)", href: "https://www.google.com/maps/place/Sharang+Marksmen+Shooting+Club/data=!4m7!3m6!1s0x3bae1513f1987bd7:0x6a9cde0f8222ad5c!8m2!3d12.9379413!4d77.6239315!16s%2Fg%2F11w26mjfl7!19sChIJ13uY8RMVrjsRXK0igg_enGo" },
    { name: "Mystery Rooms", href: "https://www.google.com/maps/place/Mystery+Rooms+-+Indira+Nagar,+Bangalore+%28OFFICIAL+Escape+Rooms%29/data=!4m7!3m6!1s0x3bae16a7f9da407f:0xf56b58069e071a2f!8m2!3d12.9696261!4d77.6415861!16s%2Fg%2F11c6cjb3zh!19sChIJf0Da-acWrjsRLxoHngZYa_U" },
    { name: "Bowling at Amoeba", href: "https://maps.app.goo.gl/qPrtfVSz6KLcMp6N8" },
  ] },
  { label: "Walks", icon: Footprints, picks: [
    place("Cubbon Park"),
    place("Sankey Tank"),
  ] },
];

export default function BangaloreMap() {
  const [index, setIndex] = useState(0);
  const { label, icon: Icon, picks } = topics[index];

  function select(i: number) {
    setIndex((i + topics.length) % topics.length);
  }

  return (
    <div className="city-atlas">
      <div className="city-drawing" role="group" aria-label="Choose a Bangalore topic">
        {topics.map(({label, icon: Pin}, i) => (
          <button key={label} aria-pressed={i === index} aria-controls="city-picks" onClick={() => select(i)}>
            <span><Pin size={16} aria-hidden="true" />{label}</span>
          </button>
        ))}
      </div>
      <div className="city-postcard">
        <div className="city-actions">
          <button aria-controls="city-picks" onClick={() => select(index + 1 + Math.floor(Math.random() * (topics.length - 1)))}>
            <Shuffle size={16} aria-hidden="true" />Surprise me
          </button>
        </div>
        <div id="city-picks">
          <header>
            <h3 id="city-topic" aria-live="polite"><Icon size={22} aria-hidden="true" />{label}</h3>
            <button aria-label="Previous topic" onClick={() => select(index - 1)}><ChevronLeft /></button>
            <button aria-label="Next topic" onClick={() => select(index + 1)}><ChevronRight /></button>
          </header>
          <ul className="city-copy" key={label}>
            {picks.map(({ name, href }) => (
              <li key={name}>
                <a href={href} target="_blank" rel="noopener noreferrer">
                  <strong>{name} <ArrowUpRight size={15} aria-hidden="true" /></strong>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
