import { useContext, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { AppContext } from '../context/AppContext.jsx';

// Show the single login form for all three roles.
export default function Login() {
  const { backendUrl, setToken } = useContext(AppContext);
  const [busy, setBusy] = useState(false);

  // Check the form and save the token if the login succeeds.
  async function handleSubmit(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const email = form.get('email').trim();
    const password = form.get('password');
    if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return toast.error('Enter a valid email address.');
    }
    if (!password) return toast.error('Enter your password.');

    setBusy(true);
    try {
      const { data } = await axios.post(backendUrl + '/auth/login', { email, password });
      if (!data.success) return toast.error(data.message);

      localStorage.setItem('store-rating-token', data.token);
      setToken(data.token);
      toast.success('Logged in.');
    } catch {
      toast.error('Could not reach the server. Try again.');
    } finally {
      setBusy(false);
    }
  }

  return <section className="panel mx-auto max-w-md p-4 sm:p-6 sm:mt-6">
    <h1 className="mb-5">Log in</h1>
    <form className="grid gap-4" onSubmit={handleSubmit} noValidate>
      <label className="block">Email
        <input name="email" type="email" autoComplete="username" required />
      </label>
      <label className="block">Password
        <input name="password" type="password" autoComplete="current-password" required />
      </label>
      <button className="button primary w-full" disabled={busy}>{busy ? 'Logging in…' : 'Log in'}</button>
    </form>
    <p className="mt-5 border-t pt-4 text-sm">Need an account? <Link to="/signup" className="text-link">Sign up</Link></p>
  </section>;
}
