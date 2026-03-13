import { useEffect, useState } from "react";
import type { DeviceRecord, StreamKind } from "../types";

export default function DeviceDetails({
  device,
  onSaveCredentials,
  onSaveStream
}: Readonly<{
  device?: DeviceRecord;
  onSaveCredentials: (deviceId: string, username: string, password: string) => void;
  onSaveStream: (deviceId: string, kind: StreamKind, url: string, requiresAuth: boolean) => void;
}>) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [url, setUrl] = useState("");
  const [kind, setKind] = useState<StreamKind>("rtsp");
  const [requiresAuth, setRequiresAuth] = useState(true);

  useEffect(() => {
    setUsername("");
    setPassword("");
    setUrl("");
    setKind("rtsp");
    setRequiresAuth(true);
  }, [device?.id]);

  if (!device) return <div className="details">Select a device to inspect evidence.</div>;

  return (
    <div className="details">
      <h3>{device.displayName}</h3>
      <div className="detail-line">IP: {device.ip}</div>
      <div className="detail-line">Kind: {device.kind}</div>
      <div className="detail-line">Open ports: {device.openPorts.join(", ") || "none"}</div>
      <div className="detail-line">Last error: {device.lastError || "none"}</div>

      <h4>Evidence</h4>
      <ul>
        {device.evidence.map((e, idx) => (
          <li key={`${e.source}-${idx}`}>
            <strong>{e.source}</strong>: {e.label} — {e.detail} (w={e.weight})
          </li>
        ))}
      </ul>

      <h4>Store credentials</h4>
      <div className="form-grid">
        <input value={username} onChange={(e) => setUsername(e.target.value)} placeholder="username" />
        <input value={password} onChange={(e) => setPassword(e.target.value)} placeholder="password" type="password" />
        <button
          type="button"
          disabled={!username.trim() || !password.trim()}
          onClick={() => onSaveCredentials(device.id, username, password)}
        >
          Save to OS keychain
        </button>
      </div>

      <h4>Manual stream override</h4>
      <div className="form-grid">
        <select aria-label="Stream type" value={kind} onChange={(e) => setKind(e.target.value as StreamKind)}>
          <option value="rtsp">RTSP</option>
          <option value="http_mjpeg">HTTP MJPEG</option>
          <option value="hls">HLS</option>
          <option value="http_snapshot">HTTP Snapshot</option>
        </select>
        <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="stream URL" />
        <label className="checkbox">
          <input type="checkbox" checked={requiresAuth} onChange={(e) => setRequiresAuth(e.target.checked)} />
          {" Requires auth"}
        </label>
        <button type="button" disabled={!url.trim()} onClick={() => onSaveStream(device.id, kind, url, requiresAuth)}>Save stream</button>
      </div>
    </div>
  );
}
