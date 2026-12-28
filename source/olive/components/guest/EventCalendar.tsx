import { CalendarPlus } from "lucide-react";
import { events } from "../../pages/schedule";
import "./EventCalendar.css";

type Selection = Record<typeof events[number]["attendanceKey"],boolean>;
const stamp = (date: Date) => date.toISOString().replace(/[-:]/g,"").slice(0,15)+"Z";

function entries(selected:Selection) {
  return events.filter(e=>selected[e.attendanceKey]).flatMap(event=>{
    const slots = event.id==="muhurtham"
      ? [{title:"Muhurtham",slot:event},{title:"Reception",slot:event.reception}]
      : [{title:event.title,slot:event}];
    return slots.map(({title,slot})=>{
      const local = (time:string) => new Date(event.isoDay+"T"+time+":00+05:30");
      return {
        title, location:event.place+", Bengaluru", start:local(slot.start),
        end:slot.end ? local(slot.end) : undefined,
        description:"Anjana & Sharath · "+slot.time+" (Bangalore time)."+
          (!slot.end ? " End time not confirmed." : "")+
          ("tentative" in event && event.tentative ? " Venue tentative." : "")
      };
    });
  });
}
type Entry = ReturnType<typeof entries>[number];

const escapeText = (s:string) => s.replace(/[\\;,]/g,"\\$&").replace(/\r\n?|\n/g,"\\n");
// RFC 5545 folds at 75 octets, including the continuation space.
function fold(line:string) {
  const encoder=new TextEncoder();
  let result="",bytes=0;
  for(const ch of line){
    const n=encoder.encode(ch).length;
    if(bytes+n>75){result+="\r\n ";bytes=1}
    result+=ch;bytes+=n;
  }
  return result;
}

function calendar(items:Entry[]) {
  const now=stamp(new Date());
  const lines=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Anjana and Sharath//Wedding//EN"];
  for(const e of items) {
    lines.push("BEGIN:VEVENT","UID:olive-"+stamp(e.start)+"@sharath1907.github.io",
      "DTSTAMP:"+now,"DTSTART:"+stamp(e.start),
      ...(e.end?["DTEND:"+stamp(e.end)]:[]),
      "SUMMARY:"+escapeText(e.title),"LOCATION:"+escapeText(e.location),
      "DESCRIPTION:"+escapeText(e.description),"END:VEVENT");
  }
  return [...lines,"END:VCALENDAR",""].map(fold).join("\r\n");
}

export default function EventCalendar({selected}:{selected:Selection}) {
  const items=entries(selected);
  if(!items.length) return null;
  return <div className="event-calendar">
    <a className="calendar-file" download="Anjana-Sharath.ics" aria-label="Add to Calendar (download .ics for your selected events)"
       href={"data:text/calendar;charset=utf-8,"+encodeURIComponent(calendar(items))}>
      <CalendarPlus size={17} aria-hidden="true"/> Add to Calendar
    </a>
  </div>;
}
