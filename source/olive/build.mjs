import {build} from "vite";
import react from "@vitejs/plugin-react";
import tailwind from "@tailwindcss/vite";
import {fileURLToPath} from "node:url";
const root=fileURLToPath(new URL(".",import.meta.url));
await build({root,configFile:false,envDir:false,mode:"pages",
  resolve:{alias:{"@":root}},plugins:[react(),tailwind()],
  base:"/invitation-themes/olive/",
  build:{outDir:"../../docs/olive",emptyOutDir:true}
});
