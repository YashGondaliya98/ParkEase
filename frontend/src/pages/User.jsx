import { api, useData, values, Table, time } from '../api';
import Nearby from '../components/Nearby';
export default function User() {
  const [me, msg, run] = useData('/user/me', 'user');
  if (!me) return <section>Loading...</section>;
  const { user: u, history } = me;
  return <section><h1>Hello, {u.name}</h1>
    <div className="plate">{u.plate}</div><p>{u.vehicle}<br />{u.email}, {u.phone}</p>
    <h2>Wallet: {u.points} points</h2>
    <form onSubmit={e => { const b = values(e); run(() => api('/user/buy', b)); }}>
      <input name="points" type="number" min="1" placeholder="Points" required /><button>Buy points (demo)</button></form>
    <p role="status">{msg}</p>
    <Nearby onBooked={() => run(async () => ({ message: 'Booked. Arrive within 15 minutes.' }))} />
    <h2>History</h2>
    <Table head={['Parking', 'Status', 'Booked', 'In', 'Out', 'Points']} rows={history.map(b =>
      [b.manager?.lotName, b.status === 'booked' ? `booked until ${time(b.expiresAt)}` : b.status, time(b.createdAt), time(b.inAt), time(b.outAt), b.cost ?? '-'])} />
  </section>;
}
