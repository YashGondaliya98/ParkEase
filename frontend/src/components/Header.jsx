import { Link, NavLink, useLocation } from 'react-router-dom';
import { session, logout } from '../api';
export default function Header() {
  useLocation(); // re-render after login
  const role = session();
  return <header>
    <Link to="/" className="logo"><b>P</b> ParkSmart</Link>
    <nav>
      <NavLink to="/about">Our aim</NavLink><NavLink to="/contact">Contact us</NavLink>
      {role ? <>
        <NavLink to={'/' + role}>My {role} page</NavLink>
        <button className="power" onClick={logout} title="Log out" aria-label="Log out">⏻</button>
      </> : <>
        <NavLink to="/login/user">User login</NavLink><NavLink to="/login/manager">Manager login</NavLink><NavLink to="/login/admin">Admin login</NavLink>
      </>}
    </nav>
  </header>;
}
