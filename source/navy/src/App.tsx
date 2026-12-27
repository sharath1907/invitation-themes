import { Navigate, Route, Routes } from "react-router-dom";
import ShareInvite from './pages/ShareInvite';
import WeddingInvitation from "./pages/WeddingInvitation";

export default function App() {
  return (
    <Routes>
      <Route path='/share' element={<ShareInvite />} />
      <Route path="/" element={<WeddingInvitation />} />
      <Route path="/edit" element={<WeddingInvitation editing />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
