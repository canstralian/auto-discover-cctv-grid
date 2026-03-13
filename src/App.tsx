import { useEffect, useMemo, useState } from "react";
import type { DeviceRecord, StreamKind } from "./types";
import {
  getLocalNetwork,
  loadDevices,
  rescanOne,
  runDiscovery,
  saveCredentials,
  saveManualStream,
  verifyDevice
} from "./lib/api";
import CameraTile from "./components/CameraTile";
import DeviceDetails from "./components/DeviceDetails";
import DeviceList from "./components/DeviceList";

export default function App() {
  const [devices, setDevices] = useState<DeviceRecord[]>([]);
  const [selected, setSelected] = useState<DeviceRecord | undefined>(undefined);
  const [subnet, setSubnet] = useState("detecting...");
  const [authorized, setAuthorized] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const [gridPreset, setGridPreset] = useState<"2x2" | "3x3" | "4x4" | "auto">("auto");
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    getLocalNetwork().then(setSubnet).catch(() => setSubnet("unavailable"));
    loadDevices().then(setDevices).catch(() => setDevices([]));
  }, []);

  const visibleDevices = useMemo(() => {
    const base = showAll ? devices : devices.filter((d) => d.kind !== "pc");
    return [...base].sort((a, b) => b.confidenceScore - a.confidenceScore);
  }, [devices, showAll]);

  async function startScan() {
    if (!authorized) return;
    setScanning(true);
    setError(null);
    try {
      const records = await runDiscovery({
        scope: "current_subnet_only",
        confirmAuthorized: true,
        strictConfirmation: false
      });
      setDevices(records);
      if (selected) {
        const next = records.find((d) => d.id === selected.id);
        setSelected(next);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setScanning(false);
    }
  }

  async function handleVerify(id: string) {
    setBusyId(id);
    setError(null);
    try {
      const updated = await verifyDevice(id);
      setDevices((curr) => curr.map((d) => (d.id === updated.id ? updated : d)));
      setSelected(updated);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusyId(null);
    }
  }

  async function handleRescanOne(id: string) {
    setBusyId(id);
    setError(null);
    try {
      const updated = await rescanOne(id);
      setDevices((curr) => curr.map((d) => (d.id === updated.id ? updated : d)));
      if (selected?.id === updated.id) setSelected(updated);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusyId(null);
    }
  }

  async function handleSaveCreds(deviceId: string, username: string, password: string) {
    setBusyId(deviceId);
    setError(null);
    try {
      await saveCredentials({ deviceId, username, password });
      await handleVerify(deviceId);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusyId(null);
    }
  }

  async function handleSaveStream(deviceId: string, kind: StreamKind, url: string, requiresAuth: boolean) {
    setBusyId(deviceId);
    setError(null);
    try {
      const updated = await saveManualStream({ deviceId, kind, url, requiresAuth });
      setDevices(updated);
      const found = updated.find((d) => d.id === deviceId);
      setSelected(found);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusyId(null);
    }
  }

  const gridMap: Record<typeof gridPreset, string> = {
    "2x2": "grid grid-2", "3x3": "grid grid-3", "4x4": "grid grid-4", auto: "grid grid-auto",
  };
  const gridClass = gridMap[gridPreset];

  return (
    <div className="app-shell">
      <header className="topbar">
        <div>
          <h1>Auto-Discover CCTV Grid</h1>
          <div className="subtle">Scanning local network {subnet}</div>
        </div>
        <div className="controls">
          <label className="checkbox">
            <input checked={authorized} onChange={(e) => setAuthorized(e.target.checked)} type="checkbox" />
            I am authorized to scan this network
          </label>
          <button disabled={!authorized || scanning} onClick={startScan}>
            {scanning ? "Scanning..." : "Start Authorized Scan"}
          </button>
        </div>
      </header>

      <div className="warning-banner">
        Use only on networks you own or are explicitly authorized to assess. Discovery is non-destructive, rate-limited, and time-bounded.
      </div>

      {error && (
        <div className="error-banner" role="alert">
          {error}
          <button onClick={() => setError(null)}>Dismiss</button>
        </div>
      )}

      <section className="toolbar">
        <label className="checkbox">
          <input checked={showAll} onChange={(e) => setShowAll(e.target.checked)} type="checkbox" />
          Show all devices
        </label>
        <select aria-label="Grid layout" value={gridPreset} onChange={(e) => setGridPreset(e.target.value as "2x2" | "3x3" | "4x4" | "auto")}>
          <option value="auto">Auto-fit</option>
          <option value="2x2">2x2</option>
          <option value="3x3">3x3</option>
          <option value="4x4">4x4</option>
        </select>
      </section>

      <div className="layout">
        <main className="main">
          <div className={gridClass}>
            {visibleDevices
              .filter((d) => d.kind === "camera_candidate" || d.kind === "camera_verified")
              .map((device) => (
                <CameraTile
                  key={device.id}
                  device={device}
                  busy={busyId === device.id}
                  onVerify={handleVerify}
                  onRescan={handleRescanOne}
                  onSelect={setSelected}
                />
              ))}
          </div>
        </main>

        <aside className="right">
          <DeviceList devices={visibleDevices} selectedId={selected?.id} onSelect={setSelected} />
          <DeviceDetails
            device={selected}
            onSaveCredentials={handleSaveCreds}
            onSaveStream={handleSaveStream}
          />
        </aside>
      </div>
    </div>
  );
}
