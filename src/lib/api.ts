import { invoke } from "@tauri-apps/api/core";
import type {
  DeviceRecord,
  ManualStreamInput,
  SaveCredentialInput,
  ScanOptions,
} from "../types";

export async function getLocalNetwork(): Promise<string> {
  return invoke<string>("get_local_network");
}

export async function runDiscovery(options: ScanOptions): Promise<DeviceRecord[]> {
  return invoke<DeviceRecord[]>("run_discovery", { options });
}

export async function loadDevices(): Promise<DeviceRecord[]> {
  return invoke<DeviceRecord[]>("load_devices");
}

export async function saveManualStream(input: ManualStreamInput): Promise<DeviceRecord[]> {
  return invoke<DeviceRecord[]>("save_manual_stream", { input });
}

export async function saveCredentials(input: SaveCredentialInput): Promise<boolean> {
  return invoke<boolean>("save_credentials", { input });
}

export async function verifyDevice(deviceId: string): Promise<DeviceRecord> {
  return invoke<DeviceRecord>("verify_device", { deviceId });
}

export async function rescanOne(deviceId: string): Promise<DeviceRecord> {
  return invoke<DeviceRecord>("rescan_one", { deviceId });
}
