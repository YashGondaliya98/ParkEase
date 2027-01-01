import { useState } from 'react';
import { useParams, useNavigate, Navigate } from 'react-router-dom';
import { api, values, session } from '../api';
export default function Login() {
  const { role } = useParams(), go = useNavigate();
  const [signup, setSignup] = useState(false), [error, setError] = useState('');
  const isNew = signup && role === 'user';
  if (session()) return <Navigate to={'/' + session()} replace />;
  const submit = async e => {
    const body = values(e);
    try {
      const { token } = await api(isNew ? '/register' : '/login/' + role, body);
      if (session()) return go('/' + session()); // logged in from another tab
      localStorage.token = token; localStorage.role = role; go('/' + role);
    } catch (err) { setError(err.message); }
  };
  return <section className="narrow"><h1>{isNew ? 'Create account' : `${role} login`}</h1>
    <form onSubmit={submit}>
      {isNew && <><input name="name" placeholder="Full name" required /><input name="phone" placeholder="Phone" required />
        <input name="plate" placeholder="Number plate" required /><input name="vehicle" placeholder="Vehicle model and colour" required /></>}
      <input name="email" type="email" placeholder="Email" required />
      <input name="password" type="password" placeholder="Password" required />
      <button>{isNew ? 'Create account' : 'Log in'}</button>
    </form>
    <p role="alert">{error}</p>
    {role === 'user' && <button className="link" onClick={() => setSignup(!signup)}>{signup ? 'I have an account' : 'New driver? Register'}</button>}
  </section>;
}
