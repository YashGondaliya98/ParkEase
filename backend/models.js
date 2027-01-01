import mongoose from 'mongoose';
const { Schema, model } = mongoose;
const login = { name: String, email: { type: String, required: true, unique: true }, password: { type: String, required: true, select: false }, phone: String };

export const User = model('User', new Schema({ ...login, plate: { type: String, required: true, unique: true }, vehicle: String, points: { type: Number, default: 0 } }));
export const Manager = model('Manager', new Schema({ ...login, lotName: String, address: String, lat: Number, lng: Number,
  capacity: { type: Number, min: 1, required: true }, occupied: { type: Number, default: 0 }, rate: { type: Number, default: 20 } }));

const booking = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User' }, manager: { type: Schema.Types.ObjectId, ref: 'Manager' },
  plate: String, status: { type: String, default: 'booked' }, active: { type: Boolean, default: true },
  expiresAt: Date, inAt: Date, outAt: Date, cost: Number
}, { timestamps: true });
// one active booking per user
booking.index({ user: 1 }, { unique: true, partialFilterExpression: { active: true } });
export const Booking = model('Booking', booking);

export const freeSlot = id => Manager.updateOne({ _id: id }, { $inc: { occupied: -1 } });
export async function expireOld() {
  let b;
  while ((b = await Booking.findOneAndUpdate({ status: 'booked', expiresAt: { $lte: new Date() } }, { status: 'expired', active: false })))
    await freeSlot(b.manager);
}
