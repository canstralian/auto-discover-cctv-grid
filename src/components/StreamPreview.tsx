import { useEffect, useRef } from "react";
import Hls from "hls.js";
import type { DeviceRecord } from "../types";

const ALLOWED_SCHEMES = /^https?:\/\//i;

function isSafeUrl(url: string): boolean {
  return ALLOWED_SCHEMES.test(url);
}

export default function StreamPreview({ device }: Readonly<{ device: DeviceRecord }>) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const playable = device.streamEndpoints.find((s) => s.playableInUi && isSafeUrl(s.url));

  useEffect(() => {
    if (!playable || !videoRef.current) return;
    if (playable.kind !== "hls") return;
    const video = videoRef.current;
    if (Hls.isSupported()) {
      const hls = new Hls();
      hls.loadSource(playable.url);
      hls.attachMedia(video);
      return () => {
        hls.destroy();
        video.removeAttribute("src");
        video.load();
      };
    }
    video.src = playable.url;
    return () => {
      video.removeAttribute("src");
      video.load();
    };
  }, [playable]);

  if (!playable) {
    return (
      <div className="tile-empty">
        <strong>No playable stream</strong>
        <div>{device.verified ? "Verified endpoint stored" : "Camera candidate is unverified"}</div>
      </div>
    );
  }

  if (playable.kind === "http_mjpeg" || playable.kind === "http_snapshot") {
    return <img className="tile-preview" src={playable.url} alt={device.displayName} />;
  }

  if (playable.kind === "hls") {
    return <video className="tile-preview" ref={videoRef} autoPlay muted controls playsInline />;
  }

  return <div className="tile-empty">Playable stream type not supported in MVP.</div>;
}
