import EventCalendar from "./EventCalendar";
import {EventPicker, EventSummary, readAttendance, noEvents, attendanceError} from "./EventPicker";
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

type ReplyProps = {
  kind: "rsvp" | "advice" | keyof typeof questions;
  guest: string;
  prefill?: string;
  rsvpName: string;
  onRsvpSaved?: (name: string) => void;
};

export default function GuestReply({kind, guest, prefill = guest, rsvpName, onRsvpSaved}: ReplyProps) {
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
  const name = draftName ?? (rsvpName || prefill);
  const reuseRsvpName = advice && !!rsvpName && draftName === null;
  // Retry the same response even if the browser blocks local storage.
  const replyId = useRef<string | null>(null);
  // Keep the exact question with the text, even across a reload or a pool change.
  const legacyDraftKey = "olive-preview-advice-draft:" + guest;
  const draftKey = "olive-preview-advice-pair:" + guest;
  const [initialDraft] = useState(() => {
    if (!advice) return {answer:"", question:""};
    try {
      const pair = JSON.parse(sessionStorage.getItem(draftKey) || "null");
      if (typeof pair?.answer === "string" && pair.answer) {
        return {answer:pair.answer as string, question:typeof pair.question === "string" ? pair.question as string : ""};
      }
      const legacy = sessionStorage.getItem(legacyDraftKey);
      if (legacy) return {answer:legacy, question:""};
    } catch { /* Storage is optional. */ }
    return {answer:"", question:drawAdviceQuestion()};
  });
  const [question, setQuestion] = useState(initialDraft.question);
  const [answer, setAnswer] = useState(initialDraft.answer);
  function rememberDraft(value: string) {
    try {
      if (value) sessionStorage.setItem(draftKey, JSON.stringify({answer:value, question}));
      else sessionStorage.removeItem(draftKey);
      sessionStorage.removeItem(legacyDraftKey);
    } catch {
      // The in-memory pair survives a failed request without browser storage.
    }
  }
  const [savedName, setSavedName] = useState("");
  const [choice, setChoice] = useState(() => rsvp ? readAttendance(guest) : null);
  const selected = choice?.attending ? choice.selected : noEvents;
  const count = choice?.count ?? "1";
  const [status, setStatus] = useState<"idle" | "pending" | "saved" | "error">("idle");
  const attending = !!choice?.attending;
  const [errorMessage, setErrorMessage] = useState("");
  const ready = !choice || !attendanceError(choice);
  const pending = status === "pending";

  useEffect(() => {
    if (!rsvp || (status !== "saved" && (status !== "idle" || choice?.edited))) return;
    function syncAttendance(event: StorageEvent) {
      if (status === "saved") {
        // Only follow confirmed changes for this response, never another party.
        const id = replyId.current;
        if (event.key === null || event.key === responseKey("rsvp", guest)) {
          setStatus("idle");
          setChoice(readAttendance(guest));
          replyId.current = null;
        } else if (id && (event.key === "olive-preview-events-" + id ||
                   event.key === "olive-preview-rsvp-guests-" + id ||
                   event.key === "olive-preview-rsvp-name-" + id)) {
          const latest = readAttendance(guest);
          const latestName = readRsvpName(guest);
          if (!latestName || latest.unknown) setStatus("idle");
          setSavedName(latestName);
          setChoice(latest);
        }
        return;
      }
      if (event.key === null || event.key === responseKey("rsvp", guest) ||
          event.key.startsWith("olive-preview-events-") || event.key.startsWith("olive-preview-rsvp-guests-")) {
        // Follow another tab's confirmed reply without replacing an in-progress edit.
        setChoice(readAttendance(guest));
      }
    }
    window.addEventListener("storage", syncAttendance);
    return () => window.removeEventListener("storage", syncAttendance);
  }, [rsvp, guest, status, choice?.edited]);

  const another = <a className="reply-link another-party" href="?another=1#rsvp"
    target="_blank" rel="noopener noreferrer" aria-label="Submit another RSVP (opens a new tab)">
    Submit another RSVP ↗
  </a>;
  const remaining = 1500 - answer.length;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!ready) return;
    if (pagesPreview) { setStatus("error"); return; }
    if (pending || !name.trim() || (!rsvp && !answer.trim())) return;
    setErrorMessage("");
    setStatus("pending");
    try {
      replyId.current ??= responseId(kind, guest);
      const body = {
        id: replyId.current, name: name.trim(),
        ...(rsvp ? { attending, guests: attending ? Number(count) : 0, events: selected } : { prompt: kind, answer: answer.trim(), question: question || undefined }),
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
          localStorage.setItem("olive-preview-events-" + body.id, JSON.stringify(selected));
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
              {attending && <EventSummary selected={selected}/>}
              {rsvp && attending && <EventCalendar selected={selected}/>}
              <button type="button" className="reply-submit" onClick={() => setStatus("idle")}>Edit reply</button>
              {rsvp && <a className="reply-link" href="#guestbook">Go to your note <ArrowRight size={16} aria-hidden="true" /></a>}
              {rsvp && another}
            </div>
          ) : (
            <>
              {choice && <div className="reply-options" role="radiogroup" aria-label="RSVP">
                {([true,false] as const).map(yes=><label key={String(yes)}>
                  <input type="radio" name="attendance" checked={attending===yes}
                    onChange={()=>{
                      setChoice({...choice,attending:yes,edited:true});
                      if (status==="error") setStatus("idle");
                    }}/>
                  {yes ? "Count me in" : "Sorry, can’t make it"}
                </label>)}
              </div>}
              {!rsvp && (kind === "advice" ? (
                <>
                  <p className="advice-example" aria-live="polite" aria-atomic="true">
                    <span key={question}>{question || "Earlier draft · original question unavailable"}</span>
                  </p>
                  <div className="advice-heading">
                    <button type="button" disabled={!!answer.trim()} onClick={() => setQuestion(drawAdviceQuestion(question))}>
                      <Shuffle size={16} aria-hidden="true" /> Shuffle
                    </button>
                    {answer.trim() && <small>Clear your note to change the question.</small>}
                  </div>
                  <label><span className="sr-only">Your note</span>
                    <textarea required rows={3} maxLength={1500} value={answer}
                      placeholder="Your note…" onChange={e => {
                        setAnswer(e.target.value);
                        rememberDraft(e.target.value);
                        if (!e.target.value) {
                          editName(null);
                          if (!question) setQuestion(drawAdviceQuestion());
                        }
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
              ))}
              {(!advice || (!reuseRsvpName && !!answer.trim())) && (
                <div className="reply-fields">
                  <label>Your name<input required autoComplete="name" maxLength={80} value={name}
                    onChange={(e) => editName(e.target.value)} /></label>
                  {choice && attending && <label className="guest-count">
                    <span>Number of guests</span>
                    <input type="number" inputMode="numeric" min={1} max={50} required value={count}
                      onChange={e=>setChoice({...choice,count:e.target.value,edited:true})}/>
                  </label>}
                </div>
              )}
              {choice && attending && <EventPicker choice={choice} change={next=>{
                setChoice(next);
                if (status === "error") setStatus("idle");
              }}/>}
              {(!advice || answer.trim().length > 0) && (
                <>
                  <button type="submit" className="reply-submit"
                    disabled={pending || !ready || !name.trim() || (!rsvp && !answer.trim())}>
                    {pending ? "Saving…" : rsvp ? (attending ? (rsvpName ? "Update RSVP" : "Send RSVP") : "Send decline") : advice ? "Submit" : "Send note"} <ArrowRight size={18} aria-hidden="true" />
                  </button>
                  {rsvp && rsvpName && another}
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
