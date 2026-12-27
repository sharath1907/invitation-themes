import { sendToSheet, sheetUrl } from "./sheetReply";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Check, ArrowRight, Shuffle } from "lucide-react";

import { drawAdviceQuestion } from "./adviceExamples";

const pagesPreview = !sheetUrl;

const questions = {
  coffee: "Where would you take us for coffee in Bangalore, and why?",
  date: "We have ₹500 and a free Sunday. What’s our date?",
  song: "Which song would get you on the Cocktail Party dance floor?",
};
function responseKey(kind: string, guest: string) {
  return "olive-preview-response-" + kind + ":" + guest;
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
    const name = id && localStorage.getItem("olive-preview-rsvp-name-" + id)?.trim();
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
      const count = localStorage.getItem("olive-preview-rsvp-guests-" + id);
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
  const nameKey = "olive-preview-name-draft:" + kind + ":" + guest;
  const [draftName, setDraftName] = useState<string | null>(() => {
    try { return sessionStorage.getItem(nameKey); } catch { return null; }
  });
  function editName(value: string | null) {
    setDraftName(value);
    try {
      if (value === null) sessionStorage.removeItem(nameKey);
      else sessionStorage.setItem(nameKey, value);
    } catch { /* Keep the in-memory edit when storage is unavailable. */ }
  }
  const advice = kind === "advice";
  const name = draftName ?? (rsvpName || guest);
  const useSignature = advice && !!rsvpName && draftName === null;
  // Retry the same response even if the browser blocks local storage.
  const replyId = useRef<string | null>(null);
  const [question, setQuestion] = useState(() => kind === "advice" ? drawAdviceQuestion() : "");
  // Keep unsent notes in this tab until cleared or successfully saved.
  const draftKey = "olive-preview-advice-draft:" + guest;
  const [answer, setAnswer] = useState(() => {
    if (!advice) return "";
    try { return sessionStorage.getItem(draftKey) ?? ""; } catch { return ""; }
  });
  function rememberDraft(value: string) {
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
  const [errorMessage, setErrorMessage] = useState("");
  const pending = status === "pending";

  useEffect(() => {
    if (!rsvp || status !== "idle" || choice?.edited) return;
    function syncAttendance(event: StorageEvent) {
      if (event.key === null || event.key === responseKey("rsvp", guest) ||
          event.key.startsWith("olive-preview-rsvp-guests-")) {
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
    if (pagesPreview) { setStatus("error"); return; }
    if (pending || !name.trim() || (rsvp ? !attendance : !answer.trim())) return;
    setErrorMessage("");
    setStatus("pending");
    try {
      replyId.current ??= responseId(kind, guest);
      const body = {
        id: replyId.current, name: name.trim(),
        ...(rsvp ? { attending, guests: attending ? Number(count) : 0 } : { prompt: kind, answer: answer.trim() }),
      };
      const problem = await sendToSheet(body);
      if (problem) {
        setErrorMessage(problem);
        setStatus("error");
        return;
      }
      if (advice) rememberDraft("");
      if (rsvp) {
        onRsvpSaved?.(body.name);
        try {
          localStorage.setItem("olive-preview-rsvp-name-" + body.id, body.name);
          localStorage.setItem("olive-preview-rsvp-guests-" + body.id, attending ? count : "0");
        } catch {
          // The confirmed name is still available on this page without storage.
        }
      }
      try { sessionStorage.removeItem(nameKey); } catch { /* No storage. */ }
      if (rsvp) setDraftName(null);
      setSavedName(body.name);
      setStatus("saved");
    } catch {
      setErrorMessage("We couldn’t confirm whether your reply was saved. Please retry in this tab.");
      setStatus("error");
    }
  }

  return (
    <section tabIndex={-1} id={rsvp ? "rsvp" : kind === "advice" ? "guestbook" : kind} className="guest-reply">
      {(rsvp || kind === "advice") && <div>
        {rsvp && <p className="wedding-date">RSVP · 16–18 April</p>}
        <h2><span>{rsvp ? "We’d love to celebrate with you." : "Marriage 101"}</span></h2>
      </div>}
      <form onSubmit={submit}>
        {pagesPreview && <p className="reply-caption">Preview only. RSVP and note submissions are unavailable.</p>}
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
                  <label><input type="radio" name="attendance" checked={attendance === "no"} onChange={() => setChoice({ attendance: "no", count, edited: true })} /> Sorry, can’t make it</label>
                </div>
              ) : kind === "advice" ? (
                <>
                  <p className="advice-example" aria-live="polite" aria-atomic="true">
                    <span key={question}>{question}</span>
                  </p>
                  <div className="advice-heading">
                    <button type="button" onClick={() => setQuestion(drawAdviceQuestion(question))}>
                      <Shuffle size={16} aria-hidden="true" /> Shuffle
                    </button>
                  </div>
                  <label><span className="sr-only">Your note</span>
                    <textarea required rows={3} maxLength={1500} value={answer}
                      placeholder="Your note…" onChange={e => {
                        setAnswer(e.target.value);
                        rememberDraft(e.target.value);
                        if (!e.target.value && advice) editName(null);
                        if (status === "error") setStatus("idle");
                      }} />
                  </label>
                  {remaining < 100 && <p className="reply-caption" aria-live="polite">
                    {remaining} {remaining === 1 ? "character" : "characters"} left
                  </p>}
                </>
              ) : (
                <label><span className="reply-question">{questions[kind]}</span>
                  <textarea required maxLength={1500} rows={2} value={answer} placeholder="Your answer…"
                    onChange={(e) => setAnswer(e.target.value)} />
                </label>
              )}
              {useSignature && (
                <p className="advice-signature" aria-live="polite">From <strong>{name}</strong></p>
              )}
              {(!advice || (!useSignature && !!answer.trim())) && (
                <div className="reply-fields">
                  <label>Your name<input required autoComplete="name" maxLength={80} value={name}
                    onChange={(e) => editName(e.target.value)} /></label>
                  {rsvp && attending && (
                    <label className="guest-count">
                      <span>Number of guests</span>
                      <input type="number" inputMode="numeric" min={1} max={50} required value={count}
                        onChange={e => setChoice({ attendance: "yes", count: e.target.value, edited: true })} />
                    </label>
                  )}
                </div>
              )}
              {(!advice || answer.trim().length > 0) && (
                <>
                  <button type="submit" className="reply-submit"
                    disabled={pending || !name.trim() || (!rsvp && !answer.trim())}>
                    {pending ? "Saving…" : rsvp ? "Send RSVP" : advice ? "Submit" : "Send note"} <ArrowRight size={18} aria-hidden="true" />
                  </button>
                  {!rsvp && !pagesPreview && name && <p className="reply-caption">Use this link in the same browser to update your note.</p>}
                </>
              )}
              {status === "error" && (
                <p role="alert">
                  {pagesPreview ? "Nothing was sent. Submissions are unavailable in this preview."
                    : errorMessage}
                </p>
              )}
            </>
          )}
        </fieldset>
      </form>
    </section>
  );
}
