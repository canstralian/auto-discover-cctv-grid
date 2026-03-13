export type DeviceKind = "unknown" | "pc" | "camera_candidate" | "camera_verified";

export type DeviceStatus =
  | "new"
  | "scanning"
  | "unverified"
  | "verified"
  | "auth_required"
  | "no_stream"
  | "network_blocked"
  | "error";

export type StreamKind = "rtsp" | "http_mjpeg" | "hls" | "http_snapshot" | "unknown";

export type EvidenceSource =
  | "mdns"
  | "ssdp"
  | "onvif"
  | "port_probe"
  | "http_probe"
  | "neighbor_table"
  | "manual";

export interface Evidence {
  source: EvidenceSource;
  label: string;
  detail: string;
  weight: number;
}

export interface StreamEndpoint {
  kind: StreamKind;
  url: string;
  requiresAuth: boolean;
  playableInUi: boolean;
  lastTestOk: boolean | null;
}

export interface DeviceRecord {
  id: string;
  ip: string;
  mac: string | null;
  hostname: string | null;
  vendor: string | null;
  model: string | null;
  kind: DeviceKind;
  confidenceScore: number;
  evidence: Evidence[];
  openPorts: number[];
  streamEndpoints: StreamEndpoint[];
  verified: boolean;
  authRequired: boolean;
  status: DeviceStatus;
  lastSeen: string;
  lastError: string | null;
  displayName: string;
}

export interface ScanOptions {
  scope: string;
  confirmAuthorized: boolean;
  strictConfirmation: boolean;
}

export interface SaveCredentialInput {
  deviceId: string;
  username: string;
  password: string;
}

export interface ManualStreamInput {
  deviceId: string;
  kind: StreamKind;
  url: string;
  requiresAuth: boolean;
}
