import {build} from "vite";
import react from "@vitejs/plugin-react";
import tailwind from "@tailwindcss/vite";
import {fileURLToPath} from "node:url";
const root=fileURLToPath(new URL(".",import.meta.url));
const endpoint = process.env.OLIVE_VERIFIED_SHEETS_URL || "";
if (endpoint && !/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(endpoint))
  throw new Error("Expected an Apps Script production URL");
await build({define:{__OLIVE_SHEETS_URL__:JSON.stringify(endpoint)},root,configFile:false,envDir:false,mode:"pages",
  resolve:{alias:{"@":root}},plugins:[react(),tailwind()],
  base:process.argv.includes("--cloudflare") ? "/" : "/the-april-wedding/",
  build:{outDir:"../../dist",emptyOutDir:true}
});
