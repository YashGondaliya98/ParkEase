import { api, useData, values, Table } from '../api';
import { loadMaps } from '../maps';
export default function Admin() {
  const [list, msg, run] = useData('/admin/managers', 'admin');
  const add = e => {
    const body = values(e), f = e.target;
    run(async () => {
      await loadMaps();
      const { Geocoder } = await google.maps.importLibrary('geocoding');
      const { results } = await new Geocoder().geocode({ address: body.location, region: 'in' });
      const place = results[0];
      await api('/admin/managers', { ...body, location: place.formatted_address, lat: place.geometry.location.lat(), lng: place.geometry.location.lng() });
      f.reset();
      return { message: 'Added at ' + place.formatted_address };
    });
  };
  return <section><h1>Parking managers</h1><p role="status">{msg}</p>
    <form className="grid" onSubmit={add}>
      <input name="name" placeholder="Manager name" required />
      <input name="location" placeholder="Parking location (full address)" required />
      <input name="capacity" type="number" min="1" placeholder="Capacity" required />
      <input name="email" type="email" placeholder="Email" required />
      <input name="password" type="password" minLength="8" placeholder="Password" required />
      <input name="charge" type="number" min="1" placeholder="Charge (points per hour)" required />
      <button>Add manager</button>
    </form>
    <Table head={['Parking', 'Manager', 'Capacity', 'In use', '']} rows={(list || []).map(m =>
      [m.lotName, m.name, m.capacity, m.occupied, <button onClick={() => confirm('Remove this manager?') && run(() => api('/admin/managers/' + m._id, null, 'DELETE'))}>Remove</button>])} />
  </section>;
}
