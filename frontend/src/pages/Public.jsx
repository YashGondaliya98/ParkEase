import { Link } from 'react-router-dom';
import Nearby from '../components/Nearby';
export const Home = () => <>
  <section className="hero">
    <h1>Your slot is waiting before you arrive</h1>
    <p>Book nearby parking. The gate reads your number plate and lets you in.</p>
    <div className="plate">GJ 06 AB 1234</div>
  </section>
  <Nearby />
</>;
export const About = () => <section><h1>Our aim</h1>
  <p>To cut the time drivers spend searching for parking, and to give parking owners a fair, automatic record of every car.</p>
  <h2>How it works</h2>
  <ol><li>Book a nearby slot. It is held for 15 minutes.</li><li>The camera matches your plate at entry.</li><li>Points are deducted at exit, per started hour.</li></ol></section>;
export const Contact = () => <section><h1>Contact us</h1><p>Email <a href="mailto:support@example.com">support@example.com</a></p><p>Vadodara, Gujarat</p></section>;
