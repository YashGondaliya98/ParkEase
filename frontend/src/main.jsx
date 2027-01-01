import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import { Home, About, Contact } from './pages/Public';
import Login from './pages/Login';
import Admin from './pages/Admin';
import Manager from './pages/Manager';
import User from './pages/User';
import { session } from './api';
import './styles.css';

// keep all tabs on the same account
window.addEventListener('storage', () => location.reload());
const Only = ({ role, children }) => session() === role ? children : <Navigate to={session() ? '/' + session() : '/login/' + role} replace />;

createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <Header />
    <main>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/login/:role" element={<Login />} />
        <Route path="/admin" element={<Only role="admin"><Admin /></Only>} />
        <Route path="/manager" element={<Only role="manager"><Manager /></Only>} />
        <Route path="/user" element={<Only role="user"><User /></Only>} />
        <Route path="*" element={<Home />} />
      </Routes>
    </main>
    <Footer />
  </BrowserRouter>
);
