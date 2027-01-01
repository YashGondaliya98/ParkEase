import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

export const session = () => localStorage.token ? localStorage.role : null;
export const logout = () => { localStorage.removeItem('token'); localStorage.removeItem('role'); location.assign('/'); };

export async function api(path, body, method = body ? 'POST' : 'GET') {
  const res = await fetch(import.meta.env.VITE_API_URL + path, { method,
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.token}` },
    body: body && JSON.stringify(body) });
  const data = await res.json();
  if (res.status === 401 && !path.startsWith('/login')) { logout(); }
  if (!res.ok) throw Object.assign(new Error(data.error), { status: res.status });
  return data;
}
// loads a dashboard, refreshes every 15s, returns [data, message, action runner]
export function useData(path, role) {
  const [data, setData] = useState(), [msg, setMsg] = useState(''), go = useNavigate();
  const load = () => api(path).then(setData).catch(e => [401, 403].includes(e.status) ? go('/login/' + role) : setMsg(e.message));
  useEffect(() => { load(); const t = setInterval(load, 15000); return () => clearInterval(t); }, [path]);
  const run = async fn => { try { const r = await fn(); setMsg(r.message || 'Done'); } catch (e) { setMsg(e.message); } load(); };
  return [data, msg, run];
}
export const values = e => { e.preventDefault(); return Object.fromEntries(new FormData(e.target)); };
export function Table({ head, rows }) {
  return <div className="scroll"><table><thead><tr>{head.map(h => <th key={h}>{h}</th>)}</tr></thead>
    <tbody>{rows.length ? rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>) : <tr><td colSpan={head.length}>Nothing here yet</td></tr>}</tbody></table></div>;
}
export const time = d => d ? new Date(d).toLocaleString() : '-';
