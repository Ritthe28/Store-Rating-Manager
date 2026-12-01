import { useContext, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { AppContext } from '../context/AppContext.jsx';

// Let the signed-in user update their password.
export default function ChangePassword() {
  const { backendUrl, token, role } = useContext(AppContext);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);

  let home = '/stores';
  if (role === 'admin') home = '/admin/dashboard';
  if (role === 'owner') home = '/owner/dashboard';

  // Check the old and new passwords before sending the request.
  async function handleSubmit(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const currentPassword = form.get('currentPassword');
    const password = form.get('password');
    if (!currentPassword) return toast.error('Enter your current password.');
    if (!/^.{8,16}$/u.test(password) || !/\p{Lu}/u.test(password) || !/[\p{P}\p{S}]/u.test(password)) {
      return toast.error('Use 8 to 16 characters with an uppercase letter and a special character.');
    }

    setBusy(true);
    try {
      const { data } = await axios.post(backendUrl + '/auth/change-password', { currentPassword, password }, {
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

  if (saved) return <Navigate to={home} />;

  return <section className="mx-auto max-w-md">
    <Link className="text-link mb-4 inline-block" to={home}>Back</Link>
    <form className="panel grid gap-4 p-4 sm:p-6" onSubmit={handleSubmit} noValidate>
      <h1>Change password</h1>
      <label className="block">Current password
        <input name="currentPassword" type="password" autoComplete="current-password" required />
      </label>
      <label className="block">New password
        <input name="password" type="password" autoComplete="new-password" required />
      </label>
      <button className="button primary w-full" disabled={busy}>{busy ? 'Saving…' : 'Save password'}</button>
    </form>
  </section>;
}
