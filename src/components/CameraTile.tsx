import type { DeviceRecord } from "../types";
import StatusBadge from "./StatusBadge";
import StreamPreview from "./StreamPreview";

export default function CameraTile({
  device,
  busy,
  onVerify,
  onRescan,
  onSelect
}: Readonly<{
  device: DeviceRecord;
  busy: boolean;
  onVerify: (id: string) => void;
  onRescan: (id: string) => void;
  onSelect: (d: DeviceRecord) => void;
}>) {
  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onSelect(device);
    }
  }

  return (
    <div className="tile" role="button" tabIndex={0} onClick={() => onSelect(device)} onKeyDown={handleKeyDown}>
      <div className="tile-header">
        <div>
          <div className="tile-title">{device.displayName}</div>
          <div className="tile-subtitle">{device.ip}</div>
        </div>
        <StatusBadge status={device.status} />
      </div>

      <StreamPreview device={device} />

      <div className="tile-footer">
        <span>Confidence: {device.confidenceScore}</span>
        <span>Ports: {device.openPorts.join(", ") || "none"}</span>
      </div>

      <div className="tile-actions">
        {!device.verified && (
          <button
            disabled={busy}
            onClick={(e) => {
              e.stopPropagation();
              onVerify(device.id);
            }}
          >
            {busy ? "Working\u2026" : "Verify"}
          </button>
        )}
        <button
          disabled={busy}
          onClick={(e) => {
            e.stopPropagation();
            onRescan(device.id);
          }}
        >
          {busy ? "Working\u2026" : "Reconnect"}
        </button>
      </div>
    </div>
  );
}
