import { useState } from 'react';
import { api, useData, Table, time } from '../api';
export default function Manager() {
  const [data, msg, run] = useData('/manager/me', 'manager');
  const [plate, setPlate] = useState(''), [image, setImage] = useState('');
  if (!data) return <section>Loading... {msg}</section>;
  const { manager: m, bookings } = data;
  const pick = e => { const f = e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => setImage(r.result); r.readAsDataURL(f); };
  const gate = dir => run(() => api('/manager/gate/' + dir, { plate, image }));
  const table = (title, status, col, value) => <><h2>{title}</h2><Table head={['Plate', 'Driver', 'Phone', col]}
    rows={bookings.filter(b => b.status === status).map(b => [b.plate, b.user?.name, b.user?.phone, value(b)])} /></>;
  return <section><h1>{m.lotName}</h1><p>{m.name}, {m.address}. {m.rate} points per hour.</p>
    <p className="big">{m.capacity - m.occupied} of {m.capacity} slots free</p>
    <div className="slots">{Array.from({ length: m.capacity }, (_, i) => <i key={i} className={i < m.occupied ? 'taken' : ''} />)}</div>
    <h2>Gate</h2>
    <input type="file" accept="image/*" capture="environment" onChange={pick} />
    <input value={plate} onChange={e => setPlate(e.target.value)} placeholder="Or type the plate" />
    <button onClick={() => gate('entry')}>Check entry</button> <button onClick={() => gate('exit')}>Check exit</button>
    <p role="status">{msg}</p>
    {table('Parked now', 'parked', 'Entered', b => time(b.inAt))}
    {table('Booked, arriving soon', 'booked', 'Expires', b => time(b.expiresAt))}
    {table('Previous users', 'done', 'Points paid', b => b.cost)}
  </section>;
}
