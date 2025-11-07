import React, { useState } from "react";
import { BrowserRouter, Routes, Route, useNavigate } from "react-router-dom";

import EntryWithPhotos from "./components/EntryWithPhotos";
import SudhaBirthdayWish from "./components/SudhaBirthdayWish";
import FinalSurprise from "./components/FinalSurprise";

import "./styles/EntryWithPhotos.css";
import "./styles/SudhaWish.css";
import "./styles/FinalSurprise.css";

/**
 * EntryWrapper
 * - local wrapper used for the "/" route so we can control the fade-out timing
 * - it shows EntryWithPhotos and when user clicks Enter, we trigger a fade
 *   then navigate to /portal after the fade completes.
 */
function EntryWrapper() {
  const navigate = useNavigate();
  const [fadeOut, setFadeOut] = useState(false);

  function handleEnter() {
    // trigger CSS fade (EntryWithPhotos expects prop `fadeOut`)
    setFadeOut(true);
    // navigate after fade completes (1100ms to match your CSS)
    setTimeout(() => {
      navigate("/portal");
    }, 1100);
  }

  return <EntryWithPhotos fadeOut={fadeOut} onEnter={handleEnter} />;
}

/**
 * PortalWrapper
 * - optional wrapper for the portal route if you want to perform route-level logic.
 * - currently just renders the portal component. SudhaBirthdayWish can itself
 *   navigate to "/final" (we used useNavigate in the earlier version).
 */
function PortalWrapper() {
  return <SudhaBirthdayWish />;
}

/**
 * App - top-level router
 */
export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<EntryWrapper />} />
        <Route path="/portal" element={<PortalWrapper />} />
        <Route path="/final" element={<FinalSurprise />} />
      </Routes>
    </BrowserRouter>
  );
}
