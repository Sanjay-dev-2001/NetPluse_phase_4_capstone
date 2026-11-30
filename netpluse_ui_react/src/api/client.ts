import type { Device, DeviceCreate, Alert } from "../types/device";

const BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
  });

  if (!response.ok) {
    throw new Error(await response.text());
  }

  return response.json();
}

export const getDevices = () => request<Device[]>("/devices");
export const getAlerts = () => request<Alert[]>("/alerts");

export const createDevice = (device: DeviceCreate) =>
  request<Device>("/devices", {
    method: "POST",
    body: JSON.stringify(device),
  });

export const updateDeviceStatus = (id: string, status: "online" | "offline") =>
  request<Device>(`/devices/${encodeURIComponent(id)}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
