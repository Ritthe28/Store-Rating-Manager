import { useContext, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { AppContext } from '../context/AppContext.jsx';

// Show the registration form for customers.
export default function Signup() {
  const { backendUrl, setToken } = useContext(AppContext);
  const [busy, setBusy] = useState(false);

  // Validate the form and sign in after the account is created.
  async function handleSubmit(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = form.get('name').trim();
    const email = form.get('email').trim();
    const address = form.get('address').trim();
    const password = form.get('password');
    if ([...name].length < 20 || [...name].length > 60) {
      return toast.error('Enter a name with 20 to 60 characters.');
    }
    if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return toast.error('Enter a valid email address.');
    }
    if (!address || [...address].length > 400) {
      return toast.error('Enter an address of up to 400 characters.');
    }
    if (!/^.{8,16}$/u.test(password) || !/\p{Lu}/u.test(password) || !/[\p{P}\p{S}]/u.test(password)) {
      return toast.error('Use 8 to 16 characters with an uppercase letter and a special character.');
    }

    setBusy(true);
    try {
      const { data } = await axios.post(backendUrl + '/auth/signup', { name, email, address, password });
      if (!data.success) return toast.error(data.message);

      localStorage.setItem('store-rating-token', data.token);
      setToken(data.token);
      toast.success('Account created.');
    } catch {
      toast.error('Could not reach the server. Try again.');
    } finally {
      setBusy(false);
    }
  }

  return <section className="panel mx-auto max-w-md p-4 sm:p-6 sm:mt-6">
    <h1 className="mb-5">Create an account</h1>
    <form className="grid gap-4" onSubmit={handleSubmit} noValidate>
      <label className="block">Name
        <input name="name" autoComplete="name" required />
      </label>
      <label className="block">Email
        <input name="email" type="email" autoComplete="email" required />
      </label>
      <label className="block">Address
        <textarea name="address" rows="3" autoComplete="street-address" required />
      </label>
      <label className="block">Password
        <input name="password" type="password" autoComplete="new-password" required />
      </label>
      <button className="button primary w-full" disabled={busy}>{busy ? 'Signing up…' : 'Sign up'}</button>
    </form>
    <p className="mt-5 border-t pt-4 text-sm">Already registered? <Link to="/login" className="text-link">Log in</Link></p>
  </section>;
}
