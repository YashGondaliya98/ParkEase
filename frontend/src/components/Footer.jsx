import { Link } from 'react-router-dom';
export default function Footer() {
  return <footer>
    <div><h3>ParkSmart</h3><p>Book a slot, drive in, pay on exit.</p></div>
    <div><h3>Pages</h3><Link to="/">Home</Link><Link to="/about">Our aim</Link><Link to="/contact">Contact us</Link></div>
    <div><h3>Sign in</h3><Link to="/login/user">Drivers</Link><Link to="/login/manager">Parking managers</Link><Link to="/login/admin">Admin</Link></div>
    <small>© {new Date().getFullYear()} ParkSmart</small>
  </footer>;
}
