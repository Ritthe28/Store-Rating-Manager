import { useContext, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { AppContext } from '../../context/AppContext.jsx';

// Show the administrator's form for adding a user.
export default function AddUser() {
  const { backendUrl, token } = useContext(AppContext);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);

  // Validate the new account and send it to the server.
  async function handleSubmit(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = form.get('name').trim();
    const email = form.get('email').trim();
    const address = form.get('address').trim();
    const password = form.get('password');
    const role = form.get('role');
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
    if (!['admin', 'user', 'owner'].includes(role)) return toast.error('Choose a role.');

    setBusy(true);
    try {
      const { data } = await axios.post(backendUrl + '/admin/add-user', { name, email, address, password, role }, {
        headers: { Authorization: 'Bearer ' + token },
      });
      if (!data.success) return toast.error(data.message);

      toast.success(data.message);
      setSaved(true);
    } catch {
      toast.error('Could not reach the server. Try again.');
    } finally {
      setBusy(false);
    }
  }

  if (saved) return <Navigate to="/admin/users" />;

  return <section className="mx-auto max-w-md">
    <Link className="text-link mb-4 inline-block" to="/admin/users">Back</Link>
    <form className="panel grid gap-4 p-4 sm:p-6" onSubmit={handleSubmit} noValidate>
      <h1>Add user</h1>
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
      <div>
        <label htmlFor="role">Role</label>
        <select id="role" name="role" defaultValue="user">
          <option value="admin">Administrator</option>
          <option value="user">Customer</option>
          <option value="owner">Store owner</option>
        </select>
      </div>
      <button className="button primary w-full" disabled={busy}>{busy ? 'Saving…' : 'Add user'}</button>
    </form>
  </section>;
}
