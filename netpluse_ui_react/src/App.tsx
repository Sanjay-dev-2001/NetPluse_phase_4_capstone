import { useEffect, useState } from "react";
import { getDevices, getAlerts, createDevice, updateDeviceStatus } from "./api/client";
import type { Device, Alert, DeviceType } from "./types/device";
import "./App.css";

function App() {
  const [devices, setDevices] = useState<Device[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    device_id: "", name: "", device_type: "router" as DeviceType,
    ip_address: "", location: ""
  });

  async function refresh() {
    try {
      const [d, a] = await Promise.all([getDevices(), getAlerts()]);
      setDevices(d);
      setAlerts(a);
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "API error");
    }
  }

  useEffect(() => { void refresh(); }, []);

  async function addDevice(e: React.FormEvent) {
    e.preventDefault();
    try {
      await createDevice(form);
      setForm({ device_id: "", name: "", device_type: "router", ip_address: "", location: "" });
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Create failed");
    }
  }

  async function toggle(device: Device) {
    try {
      await updateDeviceStatus(device.device_id, device.status === "online" ? "offline" : "online");
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Update failed");
    }
  }

  return (
    <main className="dashboard">
      <header><div><h1>NetPulse</h1><p>Network Device Monitoring</p></div>
        <button onClick={() => void refresh()}>Refresh</button></header>
      {error && <p className="error">{error}</p>}
      <section className="stats">
        <article><h2>{devices.length}</h2>Total Devices</article>
        <article><h2>{devices.filter(d => d.status === "online").length}</h2>Online</article>
        <article><h2>{devices.filter(d => d.status === "offline").length}</h2>Offline</article>
        <article><h2>{alerts.length}</h2>Alerts</article>
      </section>
      <section className="panel">
        <h2>Register Device</h2>
        <form className="device-form" onSubmit={addDevice}>
          <input required placeholder="Device ID" value={form.device_id} onChange={e => setForm({...form, device_id:e.target.value})}/>
          <input required placeholder="Name" value={form.name} onChange={e => setForm({...form, name:e.target.value})}/>
          <select value={form.device_type} onChange={e => setForm({...form, device_type:e.target.value as DeviceType})}>
            <option value="router">Router</option><option value="switch">Switch</option><option value="server">Server</option>
          </select>
          <input required placeholder="IPv4 address" value={form.ip_address} onChange={e => setForm({...form, ip_address:e.target.value})}/>
          <input placeholder="Location" value={form.location} onChange={e => setForm({...form, location:e.target.value})}/>
          <button type="submit">Add Device</button>
        </form>
      </section>
      <section className="panel">
        <h2>Devices</h2>
        <div className="table-wrap"><table><thead><tr><th>ID</th><th>Name</th><th>Type</th><th>IP</th><th>Status</th><th>Action</th></tr></thead>
          <tbody>{devices.map(d => <tr key={d.device_id}>
            <td>{d.device_id}</td><td>{d.name}</td><td>{d.device_type}</td><td>{d.ip_address}</td>
            <td className={d.status}>{d.status}</td>
            <td><button onClick={() => void toggle(d)}>Set {d.status === "online" ? "Offline" : "Online"}</button></td>
          </tr>)}</tbody></table></div>
      </section>
      <section className="panel"><h2>Alerts</h2>
        {alerts.length ? alerts.map((a,i) => <p className="alert" key={i}>{a.device_id}: {a.message}</p>) : <p>No alerts</p>}
      </section>
    </main>
  );
}
export default App;
