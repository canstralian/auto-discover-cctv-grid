import type { DeviceRecord } from "../types";
import StatusBadge from "./StatusBadge";

export default function DeviceList({
  devices,
  selectedId,
  onSelect
}: Readonly<{
  devices: DeviceRecord[];
  selectedId?: string;
  onSelect: (device: DeviceRecord) => void;
}>) {
  return (
    <div className="sidebar">
      <h3>Discovered devices</h3>
      {devices.map((d) => (
        <div
          key={d.id}
          role="button"
          tabIndex={0}
          className={`device-row ${selectedId === d.id ? "selected" : ""}`}
          onClick={() => onSelect(d)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              onSelect(d);
            }
          }}
        >
          <div>
            <div className="device-name">{d.displayName}</div>
            <div className="device-meta">
              {d.ip} · {d.vendor || "unknown vendor"}
            </div>
          </div>
          <div className="device-right">
            <StatusBadge status={d.status} />
            <div className="device-confidence">{d.confidenceScore}</div>
          </div>
        </div>
      ))}
    </div>
  );
}
