import {events} from "../../pages/schedule";
import "./EventPicker.css";

type Key = typeof events[number]["attendanceKey"];
type Selection = Record<Key,boolean>;
type Choice = {count:string; attending:boolean; selected:Selection; unknown?:boolean; edited?:boolean};
export const noEvents:Selection = {cocktail:false,mehendi:false,muhurthamReception:false};

export function attendanceError({selected,count,attending,unknown}:Choice) {
  if (!attending) return "";
  if (unknown) return "Please confirm which events you’ll attend.";
  if (!Object.values(selected).some(Boolean)) return "Choose an event or select “Sorry, can’t make it”.";
  const total=Number(count);
  return Number.isInteger(total) && total>=1 && total<=50 ? "" : "Enter a party size of 1 to 50.";
}

export function readAttendance(guest:string):Choice {
  try {
    const id=localStorage.getItem("olive-preview-response-rsvp:"+guest);
    if (id) {
      const count=localStorage.getItem("olive-preview-rsvp-guests-"+id);
      if(count==="0") return {count:"1",attending:false,selected:noEvents};
      const legacy={count:count||"",attending:true,selected:noEvents,unknown:true};
      try {
        const saved=JSON.parse(localStorage.getItem("olive-preview-events-"+id)||"null");
        if(count && saved && Object.keys(saved).length===3 &&
           events.every(({attendanceKey:k})=>typeof saved[k]==="boolean") &&
           Object.values(saved).some(Boolean)) return {count,attending:true,selected:saved};
      } catch { /* Unrecognized saved choices require review. */ }
      return legacy;
    }
  } catch { /* Keep in-page editing available. */ }
  return {count:"1",attending:true,selected:{cocktail:true,mehendi:true,muhurthamReception:true}};
}

export function EventSummary({selected}:{selected:Selection}) {
  return <p>{events.filter(e=>selected[e.attendanceKey]).map(e=>e.title).join(" · ")}</p>;
}

export function EventPicker({choice,change}:{choice:Choice;change:(next:Choice)=>void}) {
  const error=attendanceError(choice);
  return <div className="event-picker" role="group" aria-label="Events you’ll attend">
    <div className="event-choices">
      {events.map(({attendanceKey:k,title,date,isoDay})=>
        <label key={k} title={date}>
          <input type="checkbox" checked={choice.selected[k]}
            onChange={e=>change({...choice,edited:true,unknown:false,
              selected:{...choice.selected,[k]:e.target.checked}})}/>
          <span>{k === "muhurthamReception" ? "Muhurtham" : title}<time dateTime={isoDay}> {new Date(isoDay).toLocaleDateString("en-GB", {
            day:"numeric", month:"short", timeZone:"UTC"
          })}</time></span>
        </label>)}
    </div>
    {error && <p role="status">{error}</p>}
  </div>;
}
