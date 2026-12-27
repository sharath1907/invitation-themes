import { useState } from "react";
import { MessageCircle, Copy } from "lucide-react";
import { inviteTheme, cardKeys, cardTheme } from "./inviteThemes";

export default function ShareInvite() {
  const [name, setName] = useState("");
  const [feedback, setFeedback] = useState("");
  const local = ["localhost","127.0.0.1","[::1]"].includes(location.hostname);
  const [site, setSite] = useState(local ? "" : location.origin);
  const recipient = name.trim();
  let base = "";
  try {
    const url = new URL(site);
    if (url.protocol === "https:" && !url.username && !url.password) base = url.origin;
  } catch { /* Wait for a complete site address. */ }
  const params = new URLSearchParams(location.search);
  const selection = new URLSearchParams();
  if (params.has("theme")) selection.set("theme", inviteTheme(params).id);
  for (const key of cardKeys) {
    selection.set(key, cardTheme(key, params).id);
  }
  const query = selection.size ? "?" + selection.toString() : "";
  const suffix = import.meta.env.BASE_URL + query + "#for=" + encodeURIComponent(recipient);
  const message = `Dear ${recipient},\n\nWe’d love to have you with us in Bangalore, 16–18 April 2027. Here’s your invitation, the weekend plan and a little Saturday adventure. This preview does not accept replies.\n\n${base}${suffix}\n\nSharath & Anjana`;
  async function copy() {
    try {
      await navigator.clipboard.writeText(message);
      setFeedback("Invitation copied");
    } catch { setFeedback("Select the message above to copy it."); }
  }
  return (
    <main className="share-studio">
      <h1>Invite by name</h1>
      <label>Guest or family name<input maxLength={80} value={name} onChange={e => {setName(e.target.value); setFeedback("");}} placeholder="Aditi & Rahul" /></label>
      {local && <label>Published website address<input type="url" placeholder="https://…" value={site} onChange={e => {setSite(e.target.value); setFeedback("");}} /></label>}
      {recipient && <a href={suffix} target="_blank" rel="noreferrer">Preview this invitation ↗</a>}
      {base && recipient && <>
        <p>{message}</p>
        <button onClick={copy}><Copy size={18}/> Copy message</button>
        <a href={`https://wa.me/?text=${encodeURIComponent(message)}`} target="_blank" rel="noreferrer"><MessageCircle size={18}/> Open WhatsApp</a>
        <span role="status">{feedback}</span>
      </>}
    </main>
  );
}
