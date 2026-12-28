// Public deployment URL only. No spreadsheet ID, OAuth token or shared secret.
declare const __OLIVE_SHEETS_URL__: string;
export const sheetUrl = typeof __OLIVE_SHEETS_URL__ === "string" ? __OLIVE_SHEETS_URL__ : "";

export async function sendToSheet(body: object) {
  const requestId = crypto.randomUUID();
  const response = await fetch(sheetUrl, {
    method: "POST", mode: "cors", credentials: "omit", redirect: "follow",
    referrerPolicy: "no-referrer", headers: {"Content-Type":"text/plain;charset=UTF-8"},
    body: JSON.stringify({...body,requestId}), signal: AbortSignal.timeout(25000),
  });
  if (!response.ok || !response.headers.get("content-type")?.includes("application/json"))
    throw new Error("Unconfirmed");
  const result = await response.json();
  if (result?.saved === true && result.requestId === requestId) return "";
  if (result?.saved === false) {
    if (result.code === "busy") return "Please wait a minute and try again. Your reply hasn’t been saved.";
    if (result.code === "refresh") return "Your reply has newer details. Refresh before editing it again.";
    if (result.code === "invalid") return "Check your name and reply, then try again.";
    if (result.code === "unavailable") return "Submissions are paused. Nothing was sent to the sheet.";
  }
  throw new Error("Unconfirmed");
}
