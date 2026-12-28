import { WifiOff } from "lucide-react";
import { STREAM_SERVERS } from "./servers";
import { usePWA } from "../../../context/pwaContext";

type EmbedPlayerProps = {
  id: number;
  server: number;
  type?: "movie" | "tv";
  season?: number;
  episode?: number;
  title?: string;
  backdrop?: string;
};

const EmbedPlayer = ({
  id,
  server,
  type = "movie",
  season = 1,
  episode = 1,
}: EmbedPlayerProps) => {
  const { isOnline } = usePWA();
  const selectedServer = STREAM_SERVERS[server] || STREAM_SERVERS[0];

  if (!selectedServer) {
    return (
      <div className="flex items-center justify-center h-full text-zinc-500">
        Server not available
      </div>
    );
  }

  if (!isOnline) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 h-full px-6 text-center bg-zinc-950 text-zinc-300">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-400">
          <WifiOff className="h-6 w-6" />
        </div>
        <div className="space-y-1">
          <p className="text-sm font-bold text-white">You&apos;re Offline</p>
          <p className="text-xs text-zinc-400 max-w-xs">
            Streaming video servers require an active internet connection.
          </p>
        </div>
      </div>
    );
  }

  const src =
    type === "tv"
      ? selectedServer.tv(id, season, episode)
      : selectedServer.movie(id);

  return (
    <div className="relative w-full h-full bg-black">
      <iframe
        key={`${server}-${id}-${season}-${episode}`}
        src={src}
        className="w-full h-full border-0"
        allowFullScreen
        referrerPolicy="no-referrer"
        loading="eager"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"
      />
      {/* Invisible Safe Scroll Zones */}
      <div className="absolute top-0 left-0 w-full h-6 z-10 pointer-events-auto" />
      <div className="absolute top-0 left-0 w-8 h-full z-10 pointer-events-auto" />
      <div className="absolute top-0 right-0 w-8 h-full z-10 pointer-events-auto" />
    </div>
  );
};

export default EmbedPlayer;