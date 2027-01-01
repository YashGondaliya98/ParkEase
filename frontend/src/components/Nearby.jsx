import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, session, Table } from '../api';
import { loadMaps } from '../maps';

// straight-line km, used to pick the closest lots and as a fallback
const km = (a, b) => Math.hypot(b.lat - a.lat, (b.lng - a.lng) * Math.cos(a.lat * Math.PI / 180)) * 111;

export default function Nearby({ onBooked }) {
  const [lots, setLots] = useState([]), [msg, setMsg] = useState('Allow location access to see parking near you.');
  const mapBox = useRef();

  async function find() {
    let all;
    try { all = await api('/lots'); } catch (e) { return setMsg(e.message); }
    setLots(all);
    navigator.geolocation.getCurrentPosition(async ({ coords }) => {
      const me = { lat: coords.latitude, lng: coords.longitude };
      const near = all.map(l => ({ ...l, dist: km(me, l) })).sort((a, b) => a.dist - b.dist).slice(0, 25);
      setLots(near); setMsg('');
      if (!near.length) return setMsg('No parking has been added yet.');
      try {
        await loadMaps();
        const { RouteMatrix } = await google.maps.importLibrary('routes');
        const { matrix } = await RouteMatrix.computeRouteMatrix({
          origins: [me], destinations: near.map(l => ({ lat: l.lat, lng: l.lng })),
          travelMode: 'DRIVING', routingPreference: 'TRAFFIC_AWARE',
          fields: ['distanceMeters', 'durationMillis', 'condition']
        });
        setLots(near.map((l, i) => {
          const r = matrix.rows[0].items[i];
          return r.condition === 'ROUTE_EXISTS' ? { ...l, dist: r.distanceMeters / 1000, mins: Math.ceil(r.durationMillis / 60000) } : l;
        }).sort((a, b) => a.dist - b.dist));
        const { Map } = await google.maps.importLibrary('maps');
        const { AdvancedMarkerElement } = await google.maps.importLibrary('marker');
        const map = new Map(mapBox.current, { center: me, zoom: 13, mapId: 'DEMO_MAP_ID', colorScheme: 'DARK' });
        new AdvancedMarkerElement({ map, position: me, title: 'You are here' });
        near.forEach(l => new AdvancedMarkerElement({ map, position: { lat: l.lat, lng: l.lng }, title: l.lotName }));
      } catch (e) { setMsg(`Showing straight-line distance only. ${e.message}`); }
    }, () => setMsg('Location is blocked. Allow it in your browser, then refresh.'), { enableHighAccuracy: true, timeout: 10000 });
  }
  useEffect(() => { find(); }, []);

  async function book(l) {
    if (l.mins > 15 && !confirm(`It takes about ${l.mins} minutes and the slot is held for 15. Book anyway?`)) return;
    try {
      await api('/user/book', { managerId: l._id });
      setMsg('Booked. Arrive within 15 minutes.'); onBooked?.(); find();
    } catch (e) { setMsg(e.message); }
  }

  const action = l => !session() ? <Link className="btn" to="/login/user">Log in to book</Link>
    : session() === 'user' ? <button disabled={l.occupied >= l.capacity} onClick={() => book(l)}>Book</button> : '-';

  return <section><h2>Parking near you</h2><p role="status">{msg}</p>
    <div ref={mapBox} className="map" />
    <Table head={['Parking', 'Distance', 'Drive time', 'Free', 'Points/hour', '']} rows={lots.map(l => [
      <>{l.lotName}<br /><small>{l.address}</small></>, l.dist != null ? l.dist.toFixed(1) + ' km' : '-', l.mins ? l.mins + ' min' : '-',
      l.capacity - l.occupied, l.rate, action(l)])} />
  </section>;
}
