import { useState } from "react";
import { ArrowUpRight, Palette, Trophy, ChevronLeft, ChevronRight, Coffee, Footprints, IceCreamCone, Martini, Utensils, CookingPot, Gamepad2, Shuffle, type LucideIcon } from "lucide-react";
import "./BangaloreMap.css";

type PickLink = { name: string; href: string };
type Topic = { label: string; icon: LucideIcon; picks: PickLink[] };

function place(name: string, query = name): PickLink {
  return { name, href: "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(query + ", Bengaluru") };
}

const topics: Topic[] = [
  { label: "Breakfast", icon: CookingPot, picks: [
    place("Bangalore Cafe", "Bengaluru Cafe Jayanagar"),
    place("Malgudi Mylari Mane"),
  ] },
  { label: "Restaurants", icon: Utensils, picks: [
    place("Nāvu"),
    place("Wabi Sabi", "Wabi Sabi The Oberoi"),
    place("Pizza 4P’s"),
    place("Smash Guys"),
    place("Shivaji Military Hotel"),
  ] },
  { label: "Drinks", icon: Martini, picks: [
    place("Dali & Gala"),
    place("Bar Doubble"),
    place("ZLB23"),
  ] },
  { label: "Ice cream", icon: IceCreamCone, picks: [
    place("Corner House Ice Creams"),
    place("Amadora"),
  ] },
  { label: "Coffee & Matcha", icon: Coffee, picks: [
    place("The Brown Table", "The Brown Table Sadashivanagar"),
    { name: "Dyu Art Cafe", href: "https://www.google.com/maps/place/Dyu+Art+Cafe/@12.9373404,77.6176459,17z/data=!3m1!4b1!4m6!3m5!1s0x3bae144f0a0442f3:0x5cf634310edf27a8!8m2!3d12.9373404!4d77.6176459!16s%2Fg%2F1ydpv9q4x" },
    { name: "Maverick & Farmer Coffee (Halasuru)", href: "https://www.google.com/maps/place/Maverick+%26+Farmer+Coffee/@12.9811186,77.6141313,17z/data=!3m1!4b1!4m6!3m5!1s0x3bae17c01ffda98f:0xe7dc5960d063b9d1!8m2!3d12.9811186!4d77.6141313!16s%2Fg%2F11s0wybsnq" },
    place("Got Tea"),
    place("Sakura Matcha Bar"),
    place("Turtle Matcha"),
  ] },
  { label: "Art", icon: Palette, picks: [
    place("Museum of Art & Photography", "Museum of Art & Photography Kasturba Road"),
    place("National Gallery of Modern Art"),
    { name: "MAP · Hours & tickets", href: "https://map-india.org/visit-us/" },
  ] },
  { label: "Sports", icon: Trophy, picks: [
    { name: "Catch a BFC match at Sree Kanteerava Stadium", href: "https://www.bengalurufc.com/" },
    { name: "Catch a cricket match at M. Chinnaswamy Stadium", href: "https://www.iplt20.com/matches?status=fixtures" },
  ] },
  { label: "Activities", icon: Gamepad2, picks: [
    { name: "Go-karting at Torq", href: "https://torq03.com/go-karting/" },
    { name: "Sharang Rifle & Pistol Shooting Club (Koramangala)", href: "https://www.google.com/maps/place/Sharang+Marksmen+Shooting+Club/data=!4m7!3m6!1s0x3bae1513f1987bd7:0x6a9cde0f8222ad5c!8m2!3d12.9379413!4d77.6239315!16s%2Fg%2F11w26mjfl7!19sChIJ13uY8RMVrjsRXK0igg_enGo" },
    place("Mystery Rooms"),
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
      {/* Cool the warm highlights on the map paper, leaving the darker ink intact. */}
      <svg aria-hidden="true" width="0" height="0" style={{ position: "absolute" }}>
        <defs>
          <filter id="map-paper" colorInterpolationFilters="sRGB">
            <feComponentTransfer>
              <feFuncR type="linear" slope="0.972" />
              <feFuncG type="linear" slope="1.012" />
              <feFuncB type="table" tableValues="0 .125 .25 .375 .5 .64 .81 .956 1" />
            </feComponentTransfer>
          </filter>
        </defs>
      </svg>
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
