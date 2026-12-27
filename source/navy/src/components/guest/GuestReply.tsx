import { useEffect, useRef, useState, type FormEvent } from "react";
import { Check, ArrowRight, Shuffle } from "lucide-react";

import { drawAdviceQuestion } from "./adviceExamples";

// GitHub Pages has no response API. Keep the original flow available in source
// for a future backend, but never send or acknowledge a reply from this build.
const previewOnly = true;

const questions = {
  coffee: "Where would you take us for coffee in Bangalore, and why?",
  date: "We have ₹500 and a free Sunday. What’s our date?",
  song: "Which song would get you on the Cocktail Party dance floor?",
};
function responseKey(kind: string, guest: string) {
  return import.meta.env.BASE_URL + "courtyard-response-" + kind + ":" + guest;
}

function responseId(kind: string, guest: string) {
  const storageKey = responseKey(kind, guest);
  try {
    const existing = localStorage.getItem(storageKey);
    if (existing) return existing;
    const id = crypto.randomUUID();
    localStorage.setItem(storageKey, id);
    return id;
  } catch {
    return crypto.randomUUID();
  }
}

// An ID alone is not proof of a saved RSVP. It may predate a failed request.
export function readRsvpName(guest: string) {
  try {
    const id = localStorage.getItem(responseKey("rsvp", guest));
    const name = id && localStorage.getItem(import.meta.env.BASE_URL + "courtyard-rsvp-name-" + id)?.trim();
    return name && name.length <= 80 ? name : "";
  } catch {
    return "";
  }
}

type AttendanceChoice = { attendance: "yes" | "no" | ""; count: string; edited?: boolean };

// The write-only API encodes a decline as zero guests. Older responses have
// an ID but no local count, so leave those unselected until the guest chooses.
function readAttendance(guest: string): AttendanceChoice {
  try {
    const id = localStorage.getItem(responseKey("rsvp", guest));
    if (id) {
      const count = localStorage.getItem(import.meta.env.BASE_URL + "courtyard-rsvp-guests-" + id);
      if (count === "0") return { attendance: "no", count: "1" };
      if (count && /^[1-9]\d?$/.test(count) && Number(count) <= 50) {
        return { attendance: "yes", count };
      }
      return { attendance: "", count: "1" };
    }
  } catch {
    // With storage blocked the form can only start a new, in-page response.
  }
  return { attendance: "yes", count: "1" };
}

type ReplyProps = {
  kind: "rsvp" | "advice" | keyof typeof questions;
  guest: string;
  rsvpName: string;
  onRsvpSaved?: (name: string) => void;
};

export default function GuestReply({kind, guest, rsvpName, onRsvpSaved}: ReplyProps) {
  const rsvp = kind === "rsvp";
  const [draftName, setDraftName] = useState<string | null>(null);
  const advice = kind === "advice";
  const name = advice ? rsvpName : draftName ?? (rsvp ? rsvpName || guest : rsvpName);
  // Retry the same response even if the browser blocks local storage.
  const replyId = useRef<string | null>(null);
  const [question, setQuestion] = useState(() => kind === "advice" ? drawAdviceQuestion() : "");
  // Only keep a tab-local draft when the guest takes the detour to RSVP.
  const draftKey = import.meta.env.BASE_URL + "courtyard-advice-draft:" + guest;
  const [answer, setAnswer] = useState(() => {
    if (!advice) return "";
    try { return sessionStorage.getItem(draftKey) ?? ""; } catch { return ""; }
  });
  const keepingDraft = useRef(!!answer);
  function rememberDraft(value: string) {
    keepingDraft.current = !!value;
    try {
      if (value) sessionStorage.setItem(draftKey, value);
      else sessionStorage.removeItem(draftKey);
    } catch {
      // In-page navigation keeps the form mounted even with storage blocked.
    }
  }
  const [savedName, setSavedName] = useState("");
  const [choice, setChoice] = useState(() => rsvp ? readAttendance(guest) : null);
  const attendance = choice?.attendance;
  const count = choice?.count ?? "1";
  const [status, setStatus] = useState<"idle" | "pending" | "saved" | "error">("idle");
  const attending = attendance === "yes";
  const pending = status === "pending";

  useEffect(() => {
    if (!rsvp || status !== "idle" || choice?.edited) return;
    function syncAttendance(event: StorageEvent) {
      if (event.key === null || event.key === responseKey("rsvp", guest) ||
          event.key.startsWith(import.meta.env.BASE_URL + "courtyard-rsvp-guests-")) {
        // Follow another tab's confirmed reply without replacing an in-progress edit.
        setChoice(readAttendance(guest));
      }
    }
    window.addEventListener("storage", syncAttendance);
    return () => window.removeEventListener("storage", syncAttendance);
  }, [rsvp, guest, status, choice?.edited]);

  const remaining = 1500 - answer.length;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (previewOnly) {
      setStatus("error");
      return;
    }
    if (pending || !name.trim() || (rsvp ? !attendance : !answer.trim())) return;
    setStatus("pending");
    try {
      replyId.current ??= responseId(kind, guest);
      const body = {
        id: replyId.current, name: name.trim(),
        ...(rsvp ? { attending, guests: attending ? Number(count) : 0 } : { prompt: kind, answer: answer.trim() }),
      };
      const result = await fetch("/api/weekend/responses", {
        method: "PUT", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body), signal: AbortSignal.timeout(15000),
      });
      if (!result.ok || (await result.json()).saved !== true) throw new Error("Save failed");
      if (advice && keepingDraft.current) rememberDraft("");
      if (rsvp) {
        onRsvpSaved?.(body.name);
        try {
          localStorage.setItem(import.meta.env.BASE_URL + "courtyard-rsvp-name-" + body.id, body.name);
          localStorage.setItem(import.meta.env.BASE_URL + "courtyard-rsvp-guests-" + body.id, attending ? count : "0");
        } catch {
          // The confirmed name is still available on this page without storage.
        }
      }
      setSavedName(body.name);
      setStatus("saved");
    } catch {
      setStatus("error");
    }
  }

  return (
    <section tabIndex={-1} id={rsvp ? "rsvp" : kind === "advice" ? "guestbook" : kind} className="guest-reply">
      {(rsvp || kind === "advice") && <div>
        <p className="wedding-date">{rsvp ? "RSVP · 16–18 April" : "A private note for us"}</p>
        <h2>{rsvp ? "Will you join us?" : "Marriage advice for us"}</h2>
        {kind === "advice" && <p className="italic">Need all the help we can get lol :P</p>}
      </div>}
      <form onSubmit={submit} aria-describedby={previewOnly ? kind + "-notice" : undefined}>
        {previewOnly && <p id={kind + "-notice"} className="pages-notice">
          {rsvp ? "Preview only. RSVP submissions are unavailable." : "Preview only. Advice submissions are unavailable."}
        </p>}
        <fieldset disabled={pending}>
          {status === "saved" ? (
            <div role="status">
              <Check aria-hidden="true" />
              <p className="reply-question">{rsvp ? (attending ? `See you in April, ${savedName}! Party of ${count} confirmed.` : "Thanks for letting us know. We’ll miss you!") : "Your note is saved. Thank you!"}</p>
              <button type="button" className="reply-submit" onClick={() => setStatus("idle")}>Edit reply</button>
              {rsvp && <a className="reply-link" href="#guestbook">Go to your note <ArrowRight size={16} aria-hidden="true" /></a>}
            </div>
          ) : (
            <>
              {rsvp ? (
                <div className="reply-options">
                  <label><input type="radio" name="attendance" required checked={attending} onChange={() => setChoice({ attendance: "yes", count, edited: true })} /> Count me in</label>
                  <label><input type="radio" name="attendance" checked={attendance === "no"} onChange={() => setChoice({ attendance: "no", count, edited: true })} /> Can’t make it</label>
                </div>
              ) : kind === "advice" ? (
                <>
                  <div className="advice-heading">
                    <span>For inspiration</span>
                    <button type="button" onClick={() => setQuestion(drawAdviceQuestion(question))}>
                      <Shuffle size={16} aria-hidden="true" /> Shuffle
                    </button>
                  </div>
                  <p className="advice-example" aria-live="polite" aria-atomic="true">
                    <span key={question}>{question}</span>
                  </p>
                  <label>Your note
                    <textarea required rows={3} maxLength={1500} value={answer}
                      placeholder="Write us a little advice…" onChange={e => {
                        setAnswer(e.target.value);
                        if (keepingDraft.current) rememberDraft(e.target.value);
                      }} />
                  </label>
                  {remaining < 100 && <p className="reply-caption" aria-live="polite">
                    {remaining} characters left
                  </p>}
                </>
              ) : (
                <label><span className="reply-question">{questions[kind]}</span>
                  <textarea required maxLength={1500} rows={2} value={answer} placeholder="Your answer…"
                    onChange={(e) => setAnswer(e.target.value)} />
                </label>
              )}
              {advice ? (
                <p className="advice-signature" aria-live="polite">
                  {name ? <>From <strong>{name}</strong></> :
                    "Please RSVP first so we can sign your note. Your draft will stay here."}
                </p>
              ) : (
                <div className="reply-fields">
                  <label>Your name<input required autoComplete="name" maxLength={80} value={name}
                    onChange={(e) => setDraftName(e.target.value)} /></label>
                  {rsvp && attending && (
                    <label className="guest-count">
                      <span>Number of guests</span>
                      <input type="number" inputMode="numeric" min={1} max={50} required value={count}
                        onChange={e => setChoice({ attendance: "yes", count: e.target.value, edited: true })} />
                    </label>
                  )}
                </div>
              )}
              {advice && !name ? (
                <a className="reply-submit" href="#rsvp" onClick={() => rememberDraft(answer)}>
                  Go to RSVP <ArrowRight size={18} aria-hidden="true" />
                </a>
              ) : (
                <>
                  <button className="reply-submit" disabled={pending || !name.trim() || (!rsvp && !answer.trim())}>
                    {pending ? "Saving…" : rsvp ? "Send RSVP" : "Send note"} <ArrowRight size={18} aria-hidden="true" />
                  </button>
                  {!previewOnly && <p className="reply-caption">Sending again on this browser updates your {rsvp ? "RSVP" : "note"}.</p>}
                </>
              )}
              {status === "error" && <p role="alert">{previewOnly ? "Nothing was sent. This preview cannot accept replies." : "We couldn’t confirm your reply. Please try again."}</p>}
            </>
          )}
        </fieldset>
      </form>
    </section>
  );
}
