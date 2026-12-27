import { useEffect, useState } from 'react';
import { ArrowUpRight } from "lucide-react";
import { useLayoutEffect, type CSSProperties } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { themes, inviteTheme, saveDraftTheme, cardKeys, cardThemes, cardTheme, type CardKey } from "./inviteThemes";
import GuestReply, { readRsvpName } from "../components/guest/GuestReply";
import BangaloreMap from "../components/guest/BangaloreMap";
import "./WeddingInvitation.css";
import "./InvitationDetails.css";

// Exact Google Maps routes from the two hall listings at Chamara Vajra.
const muktaDirections = "https://www.google.com/maps/dir//Mukta,+Private+Limited,+Chamara+Vajra,+Chamundi+Hotel,+Jayamahal+Main+Rd,+Bengaluru,+Karnataka+560006/@13.0026012,77.5926008,18z/data=!4m16!1m7!3m6!1s0x3bae170fb6b434ef:0xb104e38d14592e06!2sMukta!8m2!3d13.0027204!4d77.5925954!16s%2Fg%2F11h1rbkfnv!4m7!1m0!1m5!1m1!1s0x3bae170fb6b434ef:0xb104e38d14592e06!2m2!1d77.5925954!2d13.0027204";
const maanikyaDirections = "https://www.google.com/maps/dir//2H2V%2B8HR+Maanikya,+Jayamahal+Main+Rd,+Munireddypalya,+J.C.Nagar,+Bengaluru,+Karnataka+560006/@13.0008692,77.5938754,18z/data=!4m16!1m7!3m6!1s0x3bae17cbde166c55:0x166cc1167e992700!2sMaanikya!8m2!3d13.0008692!4d77.5938754!16s%2Fg%2F11vj5z91wd!4m7!1m0!1m5!1m1!1s0x3bae17cbde166c55:0x166cc1167e992700!2m2!1d77.5941616!2d13.0009025";

const events = [
  { id: "sangeet", title: "Cocktail Party", date: "Friday · 16 April", time: "7pm onwards", place: "Mukta, Chamara Vajra", maps: muktaDirections },
  { id: "mehendi", title: "Mehendi", date: "Saturday · 17 April", time: "6pm–10pm", place: "Bangalore Golf Club · tentative", maps: null },
  { id: "muhurtham", title: "Muhurtham & Reception", date: "Sunday · 18 April", time: "9:00–10:00 a.m.", place: "Manikya, Chamara Vajra", maps: maanikyaDirections },
] as const;

export default function WeddingInvitation({ editing = false }: { editing?: boolean }) {
  const { hash } = useLocation();
  const recipient = new URLSearchParams(hash.slice(1)).get("for")?.trim().slice(0, 80);
  const [guest, setGuest] = useState<string>(() => recipient ?? window.history.state?.inviteGuest ?? "");
  // Section anchors replace #for= in the URL. Keep the invitation scoped to
  // this history entry on reload, without carrying it into unrelated links.
  useLayoutEffect(() => {
    if (recipient !== undefined) {
      setGuest(recipient);
    } else if (guest && hash && document.getElementById(hash.slice(1))) {
      window.history.replaceState({ ...window.history.state, inviteGuest: guest }, "");
    }
  }, [guest, hash, recipient]);
  return <Invitation key={guest} guest={guest} editing={editing} />;
}

function Invitation({ guest, editing }: { guest: string; editing: boolean }) {
  const { search } = useLocation();
  const navigate = useNavigate();
  const params = new URLSearchParams(search);
  const showPicker = editing || params.has("themes");
  const theme = inviteTheme(params, showPicker);
  function themeUrl(id: string, editor: boolean, change?: CardKey) {
    const next = new URLSearchParams(search);
    next.set("theme", change ? theme.id : id);
    for (const key of cardKeys) {
      next.set(key, change === key ? id : cardTheme(key, params, showPicker).id);
    }
    next.delete("themes");
    return (editor ? "/edit/?" : "/?") + next.toString() + location.hash;
  }
  useEffect(() => {
    if (!showPicker) return;
    saveDraftTheme(theme.id);
    const draft = new URLSearchParams(search);
    for (const key of cardKeys) saveDraftTheme(cardTheme(key, draft, true).id, key);
  }, [showPicker, theme.id, search]);
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.dataset.inviteTheme = theme.id;
    root.style.setProperty("--lotus-paper", theme.paper);
    root.style.setProperty("--invite-art", `url("${import.meta.env.BASE_URL}img/${theme.file}")`);
    return () => {
      delete root.dataset.inviteTheme;
      root.style.removeProperty("--lotus-paper");
      root.style.removeProperty("--invite-art");
    };
  }, [theme]);
  // Keep native anchor scrolling, focus and history. Links can share a scroll
  // position on desktop, so a new arrival cannot depend on a scrollend event.
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let animations: Animation[] = [];
    function cancelArrival() {
      cancelAnimationFrame(frame);
      animations.forEach(animation => animation.cancel());
      animations = [];
    }
    function arrival(event: MouseEvent) {
      if (reduced.matches || event.defaultPrevented || event.button !== 0 ||
          event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      const link = event.target instanceof Element &&
        event.target.closest<HTMLAnchorElement>('.wedding-invitation a[href^="#"]');
      if (!link) return;
      const section = document.getElementById(link.hash.slice(1));
      if (!section) return;
      cancelArrival();
      const margin = parseFloat(getComputedStyle(section).scrollMarginTop) || 0;
      const destination = Math.min(
        section.getBoundingClientRect().top + window.scrollY - margin,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      const start = performance.now();
      function approach(now: number) {
        if (now - start > 1800 || !section?.matches(":target")) return;
        if (Math.abs(window.scrollY - destination) > 100) {
          frame = requestAnimationFrame(approach);
          return;
        }
        // Lift the title and gently bring in the details. Keep every input,
        // button and link stationary and usable throughout the transition.
        section.querySelectorAll(".wedding-date, h2, dl, :scope > p, :scope > div > .italic").forEach(el => {
          const heading = el.matches("h2");
          const detail = el.matches("dl, .italic") || el.parentElement === section;
          if (!el.animate) return;
          animations.push(el.animate([
            { opacity: .55, transform: heading ? "translateY(14px) scale(.955)" : "translateY(8px)" },
            { opacity: 1, transform: "none" },
          ], {
            duration: heading ? 680 : 560, delay: detail ? 95 : 0,
            easing: "cubic-bezier(.2,.7,.25,1)", fill: "backwards",
          }));
        });
      }
      frame = requestAnimationFrame(approach);
    }
    document.addEventListener("click", arrival);
    reduced.addEventListener("change", cancelArrival);
    return () => {
      cancelArrival();
      reduced.removeEventListener("change", cancelArrival);
      document.removeEventListener("click", arrival);
    };
  }, []);
  const [rsvpName, setRsvpName] = useState(() => readRsvpName(guest));
  useEffect(() => {
    function syncRsvpName(event: StorageEvent) {
      if (event.key === null || event.key.startsWith(import.meta.env.BASE_URL + "courtyard-rsvp-name-") ||
          event.key === "courtyard-response-rsvp:" + guest) {
        setRsvpName(readRsvpName(guest));
      }
    }
    window.addEventListener("storage", syncRsvpName);
    return () => window.removeEventListener("storage", syncRsvpName);
  }, [guest]);
  useEffect(() => {
    const section = document.getElementById(location.hash.slice(1));
    if (!section) return;
    const frame = requestAnimationFrame(() => section.scrollIntoView({ behavior: "instant" }));
    return () => cancelAnimationFrame(frame);
  }, []);
  return (
    <main className="wedding-invitation">
      {showPicker && (
        <aside className="theme-picker" aria-label="Invitation themes">
          <label htmlFor="draft-theme">Draft</label>
          <select id="draft-theme" aria-label="Choose invitation theme" value={theme.id}
            onChange={event => navigate(themeUrl(event.target.value, true))}>
            {themes.map(option => <option key={option.id} value={option.id}>{option.name}</option>)}
          </select>
          <a href={import.meta.env.BASE_URL + themeUrl(theme.id, false).slice(1)} target="_blank" rel="noopener noreferrer">Guest view ↗</a>
        </aside>
      )}
      <header className="wedding-poster">
        <div>
          {guest && <p className="guest-greeting">Dear {guest}, come celebrate with us</p>}
          <p className="wedding-date">16–18 April 2027 · Bangalore</p>
          <h1>Anjana <i>&amp;</i> Sharath</h1>
          <nav className="wedding-roadmap" aria-label="Wedding events">
            {events.map(({ id, title, date }) => (
              <a href={`#${id}`} key={id}>
                <span>{date.split(/ [·|] /)[1]}</span>{title}
              </a>
            ))}
          </nav>
          <a className="poster-rsvp" href="#rsvp">RSVP</a>
        </div>
      </header>
      <div className="event-grid">
      {events.map(({ id, title, date, time, place, maps }) => {
        const key = id === "sangeet" ? "cocktail" : id;
        const card = cardTheme(key, params, showPicker);
        return (
        <section tabIndex={-1} key={id} id={id} className={`wedding-event wedding-${id}`} aria-labelledby={`${id}-title`}
          data-card={card.id}
          data-lettering={card.id === "silk" || card.id === "mist" || card.id === "lilies" ? "direct" : undefined}
          style={{ "--card-art": `url("${import.meta.env.BASE_URL}img/${card.file}")` } as CSSProperties}>
          {showPicker && (
            <label className="card-picker">
              <span>{title}</span>
              <select aria-label={`${title} theme`} value={card.id}
                onChange={event => navigate(themeUrl(event.target.value, true, key))}>
                {cardThemes[key].map(option => <option key={option.id} value={option.id}>{option.name}</option>)}
              </select>
            </label>
          )}
          <div className="wedding-event-copy">
            <h2 id={`${id}-title`}>{title}</h2>
            <p className="wedding-date">{date}</p>
            {id === "muhurtham" ? (
              <dl>
                <div>
                  <dt>Muhurtham</dt>
                  <dd>{time}</dd>
                </div>
                <div id="reception">
                  <dt>Reception</dt>
                  <dd>11:00 a.m. onwards</dd>
                </div>
                <div>
                  <dt>Venue</dt>
                  <dd>{place}</dd>
                </div>
              </dl>
            ) : (
              <dl>
                <div><dt>Time</dt><dd>{time}</dd></div>
                <div><dt>Venue</dt><dd>{place}</dd></div>
              </dl>
            )}
            {maps ? <a aria-label={`Directions to ${title}`} href={maps} target="_blank" rel="noopener noreferrer">Directions <ArrowUpRight size={16} aria-hidden="true" /></a>
              : <span className="directions-pending">Directions pending</span>}
          </div>
        </section>
        );
      })}
      </div>
      <GuestReply kind="rsvp" guest={guest} rsvpName={rsvpName} onRsvpSaved={setRsvpName} />
      <section tabIndex={-1} className="wedding-city" id="city" aria-labelledby="bangalore-title">
        <h2 id="bangalore-title">Bangalore <i>through our POV</i></h2>
        <p>Here's where we’d take you in our favourite city.</p>
        <BangaloreMap />
      </section>
      <GuestReply kind="advice" guest={guest} rsvpName={rsvpName} />
      <footer className="invitation-footer" aria-hidden="true" />
    </main>
  );
}
