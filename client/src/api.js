import { useEffect, useState } from 'react';
const BASE = import.meta.env.VITE_API || 'http://localhost:5000/api';
export async function api(path, method = 'GET', body) {
  const token = localStorage.getItem('token');
  const r = await fetch(BASE + path, { method, headers: { 'Content-Type': 'application/json', ...(token && { Authorization: 'Bearer ' + token }) }, body: body && JSON.stringify(body) });
  const data = r.status === 204 ? null : await r.json();
  if (!r.ok) throw new Error(data.message);
  return data;
}
export function useData(path) {
  const [s, set] = useState({ loading: true });
  const load = () => api(path).then(data => set({ data }), e => set({ error: e.message }));
  useEffect(() => { set({ loading: true }); load(); }, [path]);
  return { ...s, load };
}
export const me = () => JSON.parse(localStorage.getItem('user') || 'null');
