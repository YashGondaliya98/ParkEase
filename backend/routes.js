import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User, Manager, Booking, freeSlot } from './models.js';

const r = Router();
const fail = (res, code, error) => res.status(code).json({ error });
const clean = p => String(p || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
const sign = (id, role) => jwt.sign({ id, role }, process.env.JWT_SECRET, { expiresIn: '1d' });
const auth = role => (req, res, next) => {
  try {
    req.auth = jwt.verify(req.headers.authorization?.split(' ')[1], process.env.JWT_SECRET);
  } catch { return fail(res, 401, 'Please log in'); }
  req.auth.role === role ? next() : fail(res, 403, 'Not allowed');
};
const account = async b => ({ name: String(b.name || ''), email: String(b.email || '').toLowerCase(), phone: String(b.phone || ''),
  password: await bcrypt.hash(String(b.password), 10) });

r.post('/register', async (req, res) => {
  const b = req.body, plate = clean(b.plate);
  if (!b.email || String(b.password || '').length < 8 || plate.length < 6) return fail(res, 400, 'Need email, 8+ character password and valid plate');
  const u = await User.create({ ...(await account(b)), plate, vehicle: String(b.vehicle || '') });
  res.json({ token: sign(u.id, 'user'), role: 'user' });
});

r.post('/login/:role', async (req, res) => {
  const { role } = req.params, email = String(req.body.email || '').toLowerCase(), password = String(req.body.password || '');
  if (role === 'admin') {
    if (email !== process.env.ADMIN_EMAIL.toLowerCase() || password !== process.env.ADMIN_PASSWORD) return fail(res, 401, 'Wrong email or password');
    return res.json({ token: sign('admin', role), role });
  }
  const Model = { user: User, manager: Manager }[role];
  const a = Model && await Model.findOne({ email }).select('+password');
  if (!a || !(await bcrypt.compare(password, a.password))) return fail(res, 401, 'Wrong email or password');
  res.json({ token: sign(a.id, role), role });
});

// Public list for the home page
r.get('/lots', async (req, res) => res.json(await Manager.find().select('lotName address lat lng capacity occupied rate')));

// Admin
r.get('/admin/managers', auth('admin'), async (req, res) => res.json(await Manager.find()));
r.post('/admin/managers', auth('admin'), async (req, res) => {
  const b = req.body, lat = Number(b.lat), lng = Number(b.lng), location = String(b.location || '').trim();
  if (!b.name || !b.email || !location || String(b.password || '').length < 8 || !(b.capacity >= 1) || !(b.charge >= 1) || !Number.isFinite(lat) || !Number.isFinite(lng))
    return fail(res, 400, 'Fill every field. Password needs 8+ characters.');
  await Manager.create({ ...(await account(b)), lotName: location.split(',')[0], address: location, lat, lng, capacity: b.capacity, rate: b.charge });
  res.json({ ok: true });
});
r.delete('/admin/managers/:id', auth('admin'), async (req, res) => {
  if (await Booking.exists({ manager: req.params.id, active: true })) return fail(res, 409, 'This parking has active bookings');
  await Manager.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
});

// User
r.get('/user/me', auth('user'), async (req, res) => res.json({
  user: await User.findById(req.auth.id),
  history: await Booking.find({ user: req.auth.id }).populate('manager', 'lotName').sort('-createdAt')
}));
r.get('/user/lots', auth('user'), async (req, res) => res.json(await Manager.find().select('lotName address lat lng capacity occupied rate')));
r.post('/user/buy', auth('user'), async (req, res) => {
  if (process.env.DEMO_PAYMENTS !== 'true') return fail(res, 501, 'Payment gateway not connected');
  const points = Number(req.body.points);
  if (!Number.isInteger(points) || points < 1 || points > 5000) return fail(res, 400, 'Enter 1 to 5000 points');
  await User.updateOne({ _id: req.auth.id }, { $inc: { points } });
  res.json({ ok: true });
});
r.post('/user/book', auth('user'), async (req, res) => {
  const u = await User.findById(req.auth.id);
  const m = await Manager.findById(String(req.body.managerId));
  if (!m) return fail(res, 404, 'Parking not found');
  if (u.points < m.rate) return fail(res, 402, `You need at least ${m.rate} points`);
  const held = await Manager.findOneAndUpdate({ _id: m._id, $expr: { $lt: ['$occupied', '$capacity'] } }, { $inc: { occupied: 1 } });
  if (!held) return fail(res, 409, 'Parking is full');
  try {
    await Booking.create({ user: u._id, manager: m._id, plate: u.plate, expiresAt: new Date(Date.now() + 15 * 60000) });
  } catch (e) { await freeSlot(m._id); throw e; }
  res.json({ ok: true });
});

// Parking manager
r.get('/manager/me', auth('manager'), async (req, res) => res.json({
  manager: await Manager.findById(req.auth.id),
  bookings: await Booking.find({ manager: req.auth.id }).populate('user', 'name phone vehicle').sort('-createdAt')
}));
r.post('/manager/gate/:dir', auth('manager'), async (req, res) => {
  let plate = clean(req.body.plate);
  if (!plate && req.body.image) {
    const ml = await fetch(`${process.env.ML_URL}/recognize`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ image: req.body.image }) });
    if (!ml.ok) return fail(res, 502, 'Plate reader failed. Type the number instead.');
    plate = clean((await ml.json()).plate);
  }
  if (!plate) return fail(res, 422, 'No plate detected');
  const entry = req.params.dir === 'entry';
  const b = await Booking.findOne({ manager: req.auth.id, plate, status: entry ? 'booked' : 'parked' });
  if (!b) return fail(res, 404, `${plate}: no ${entry ? 'booking' : 'parked car'} found. Gate closed.`);
  if (entry) {
    const ok = await Booking.findOneAndUpdate({ _id: b._id, status: 'booked', expiresAt: { $gt: new Date() } }, { status: 'parked', inAt: new Date() });
    return ok ? res.json({ message: `${plate}: entry allowed` }) : fail(res, 409, 'Booking expired');
  }
  const m = await Manager.findById(req.auth.id), outAt = new Date();
  const cost = Math.max(1, Math.ceil((outAt - b.inAt) / 3600000)) * m.rate; // per started hour
  // claim first so one car can't be charged twice
  if (!(await Booking.findOneAndUpdate({ _id: b._id, status: 'parked' }, { status: 'leaving' }))) return fail(res, 409, 'Already processing');
  const paid = await User.findOneAndUpdate({ _id: b.user, points: { $gte: cost } }, { $inc: { points: -cost } });
  if (!paid) {
    await Booking.updateOne({ _id: b._id }, { status: 'parked' });
    return fail(res, 402, `${plate}: needs ${cost} points. Gate closed until the wallet is topped up.`);
  }
  await Booking.updateOne({ _id: b._id }, { status: 'done', active: false, outAt, cost });
  await freeSlot(req.auth.id);
  res.json({ message: `${plate}: ${cost} points paid, exit allowed` });
});
export default r;
