import { Suspense, lazy } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { SpeedInsights } from "@vercel/speed-insights/react";
import { Analytics } from "@vercel/analytics/react";
import Loader from "../components/common/Loader";
import AdBlockTip from "../components/common/AdBlockTip";
import MobileBottomNav from "../components/common/MobileBottomNav";
import { PWAProvider } from "../context/PWAProvider";
import { PWAStatusBanners } from "../components/pwa/PWAStatusBanners";

import Home from "../pages/Home/Home";

const Browse = lazy(() => import("../pages/Browse/Browse"));
const Languages = lazy(() => import("../pages/Languages/Languages"));
const Movie = lazy(() => import("../pages/Movie/Movie"));
const Series = lazy(() => import("../pages/Series/Series"));

function App() {
  return (
    <PWAProvider>
      <BrowserRouter>
        <Suspense fallback={<Loader />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/languages" element={<Languages />} />
            <Route path="/browse" element={<Browse />} />
            <Route path="/browse/:id" element={<Movie />} />
            <Route path="/watch/movie/:id" element={<Movie />} />
            <Route path="/watch/tv/:id" element={<Series />} />
            <Route path="/watch/tv/:id/:season/:episode" element={<Series />} />
            <Route path="*" element={<Home />} />
          </Routes>
        </Suspense>
        <MobileBottomNav />
        <PWAStatusBanners />
      </BrowserRouter>

      <AdBlockTip />
      <SpeedInsights />
      <Analytics />
    </PWAProvider>
  );
}

export default App;
