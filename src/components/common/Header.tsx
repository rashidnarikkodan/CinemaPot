import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { Download, Search } from "lucide-react";
import CinemaPotIcon from "./CinemaPotIcon";
import SearchModal from "./Search";
import { usePWA } from "../../context/pwaContext";

const Header = () => {
  const [isSearchOpen, setSearchOpen] = useState(false);
  const navigate = useNavigate();
  const { canInstall, promptInstall } = usePWA();

  const navItems = [
    { name: "Home", path: "/" },
    { name: "Languages", path: "/languages" },
    { name: "Movies", path: "/browse?type=movie" },
    { name: "Series", path: "/browse?type=tv" },
  ];

  return (
    <>
      <header
        className="fixed top-0 left-0 z-40 w-full pt-[env(safe-area-inset-top)] backdrop-blur-xl bg-black/60 border-none transition-all duration-300 select-none"
        role="banner"
      >
        {/* ─── Mobile Top Bar (Enlarged size, Brand Only) ─── */}
        <div className="flex md:hidden h-15 items-center justify-between px-5">
          {/* Left: Brand */}
          <div
            onClick={() => navigate("/")}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                navigate("/");
              }
            }}
            className="flex items-center gap-2.5 cursor-pointer active:scale-95 transition-transform"
            role="link"
            tabIndex={0}
            aria-label="CinemaPot Home"
          >
            <div className="h-8 w-8 shrink-0">
              <CinemaPotIcon variant="inverted" className="w-full h-full" aria-hidden={true} />
            </div>
            <span className="text-base font-black tracking-tighter text-white uppercase italic">
              CINEMA<span className="text-red-600">POT</span>
            </span>
          </div>

          {canInstall && (
            <button
              type="button"
              onClick={promptInstall}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.06] px-3 py-1.5 text-xs font-bold text-zinc-200 hover:bg-red-600 hover:text-white hover:border-red-500 transition-colors cursor-pointer"
              aria-label="Install CinemaPot app"
            >
              <Download size={14} aria-hidden="true" />
              <span>Install</span>
            </button>
          )}
        </div>

        {/* ─── Desktop Header ─── */}
        <div className="hidden md:flex h-14 items-center justify-between px-6 lg:px-12">
          {/* Left: Brand & Desktop Navigation */}
          <div className="flex items-center gap-10">
            <div
              onClick={() => navigate("/")}
              className="flex items-center gap-2 cursor-pointer group"
              role="link"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  navigate("/");
                }
              }}
              aria-label="CinemaPot Home"
            >
              <div className="relative flex h-9 w-9 items-center justify-center shrink-0">
                <CinemaPotIcon variant="inverted" className="h-full w-full" aria-hidden={true} />
              </div>
              <span className="text-xl font-black tracking-tighter text-white uppercase italic">
                CINEMA<span className="text-red-600">POT</span>
              </span>
            </div>
          </div>

          {/* Desktop Nav */}
          <nav
            className="flex items-center gap-10 text-[13px] font-bold uppercase tracking-widest text-zinc-400"
            role="navigation"
            aria-label="Main Navigation"
          >
            {navItems.map((item) => (
              <NavLink
                key={item.name}
                to={item.path}
                className={({ isActive }) =>
                  `hover:text-white transition-all duration-300 relative py-2 group/nav ${
                    isActive ? "text-white" : ""
                  }`
                }
              >
                {item.name}
                <div className="absolute bottom-0 left-0 w-0 h-0.5 bg-red-600 transition-all duration-300 group-hover/nav:w-full" />
              </NavLink>
            ))}
          </nav>

          {/* Right: Install & Search (Desktop only) */}
          <div className="hidden md:flex items-center gap-2 text-zinc-400 px-2 lg:px-6">
            {canInstall && (
              <button
                type="button"
                onClick={promptInstall}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.05] px-3 py-1.5 text-xs font-bold text-zinc-200 hover:bg-red-600 hover:text-white hover:border-red-500 transition-all cursor-pointer"
                aria-label="Install CinemaPot app"
                title="Install CinemaPot"
              >
                <Download size={14} aria-hidden="true" />
                <span className="hidden lg:inline">Install</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="hover:text-white transition-all duration-300 hover:scale-110 p-2.5 rounded-full hover:bg-white/5 flex items-center gap-2 text-xs font-bold uppercase tracking-wider cursor-pointer"
              aria-label="Search movies and series"
            >
              <Search size={20} aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {isSearchOpen && <SearchModal onClose={() => setSearchOpen(false)} />}
    </>
  );
};

export default Header;
