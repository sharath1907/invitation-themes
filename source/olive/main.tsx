import {createRoot} from "react-dom/client";
import {BrowserRouter} from "react-router-dom";
import "./index.css";
import WeddingInvitation from "./pages/WeddingInvitation";
import "./type.css";
import { FilePlayer } from "./pages/FilePlayer";
import "./pages/FilePlayer.css";
createRoot(document.getElementById("root")!).render(
  <BrowserRouter basename={import.meta.env.BASE_URL}>
    <div className="invitation-scroll" tabIndex={0} role="region" aria-label="Wedding invitation">
      <WeddingInvitation />
    </div>
    <FilePlayer />
  </BrowserRouter>
);
