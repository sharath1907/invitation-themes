// Exact Google Maps routes from the two hall listings at Chamara Vajra.
const muktaDirections = "https://www.google.com/maps/dir//Mukta,+Private+Limited,+Chamara+Vajra,+Chamundi+Hotel,+Jayamahal+Main+Rd,+Bengaluru,+Karnataka+560006/@13.0026012,77.5926008,18z/data=!4m16!1m7!3m6!1s0x3bae170fb6b434ef:0xb104e38d14592e06!2sMukta!8m2!3d13.0027204!4d77.5925954!16s%2Fg%2F11h1rbkfnv!4m7!1m0!1m5!1m1!1s0x3bae170fb6b434ef:0xb104e38d14592e06!2m2!1d77.5925954!2d13.0027204";
const maanikyaDirections = "https://www.google.com/maps/dir//2H2V%2B8HR+Maanikya,+Jayamahal+Main+Rd,+Munireddypalya,+J.C.Nagar,+Bengaluru,+Karnataka+560006/@13.0008692,77.5938754,18z/data=!4m16!1m7!3m6!1s0x3bae17cbde166c55:0x166cc1167e992700!2sMaanikya!8m2!3d13.0008692!4d77.5938754!16s%2Fg%2F11vj5z91wd!4m7!1m0!1m5!1m1!1s0x3bae17cbde166c55:0x166cc1167e992700!2m2!1d77.5941616!2d13.0009025";

// Club pin from https://bgc1876.com/contact-us/
const clubDirections = "https://www.google.com/maps/dir/?api=1&destination=Bengaluru+Golf+Club%2C+2+Sankey+Road%2C+High+Grounds%2C+Bengaluru+560001&destination_place_id=ChIJCeenCEAWrjsRZE_4s9QMs1Q";

// Local Bangalore dates and 24-hour times shared by the cards and exports.
function day(isoDay: string) {
  const date = new Date(isoDay + "T00:00:00Z");
  const part = (options: Intl.DateTimeFormatOptions) =>
    date.toLocaleDateString("en-GB", {...options, timeZone:"UTC"});
  return {isoDay, date: part({weekday:"long"}) + " · " + part({day:"numeric",month:"long"})};
}

function slot(start: string, end?: string) {
  const clock = (v:string) => (Number(v.slice(0,2)) % 12 || 12) + v.slice(2);
  const period = (v:string) => v < "12:00" ? "a.m." : "p.m.";
  const time = end
    ? clock(start) + (period(start) === period(end) ? "" : " " + period(start)) + "–" + clock(end) + " " + period(end)
    : clock(start) + " " + period(start) + " onwards";
  return {start,end,time};
}

export const events = [
  { id: "sangeet", attendanceKey: "cocktail", title: "Cocktail Party", ...day("2027-04-16"), ...slot("19:00"), place: "Mukta, Chamara Vajra", maps: muktaDirections },
  { id: "mehendi", attendanceKey: "mehendi", title: "Mehendi", ...day("2027-04-17"), ...slot("18:00","22:00"), place: "Bangalore Golf Club · tentative", maps: clubDirections, tentative: true },
  { id: "muhurtham", attendanceKey: "muhurthamReception", title: "Muhurtham & Reception", ...day("2027-04-18"), ...slot("09:00","09:45"), reception: slot("11:00"), place: "Maanikya, Chamara Vajra", maps: maanikyaDirections },
] as const;
