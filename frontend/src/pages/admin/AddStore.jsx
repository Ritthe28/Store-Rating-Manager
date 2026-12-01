import { useContext, useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { AppContext } from '../../context/AppContext.jsx';

// Show the form for adding a store and assigning an owner.
export default function AddStore() {
  const { backendUrl, token } = useContext(AppContext);
  const [owners, setOwners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    // Load only owners who do not already manage a store.
    async function loadOwners() {
      try {
        const { data } = await axios.get(backendUrl + '/admin/users', {
          headers: { Authorization: 'Bearer ' + token },
          params: { role: 'owner', available: 'true' },
        });
        if (!data.success) {
          setLoadError(data.message);
          return toast.error(data.message);
        }
        setOwners(data.users);
      } catch {
        setLoadError('Could not load store owners.');
        toast.error('Could not load store owners.');
      } finally {
        setLoading(false);
      }
    }

    loadOwners();
  }, [backendUrl, token]);

  // Validate the store and save it with the selected owner.
  async function handleSubmit(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = form.get('name').trim();
    const email = form.get('email').trim();
    const address = form.get('address').trim();
    const ownerId = Number(form.get('ownerId'));
    if ([...name].length < 20 || [...name].length > 60) {
      return toast.error('Enter a name with 20 to 60 characters.');
    }
    if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return toast.error('Enter a valid email address.');
    }
    if (!address || [...address].length > 400) {
      return toast.error('Enter an address of up to 400 characters.');
    }
    if (!ownerId) return toast.error('Choose a store owner.');

    setBusy(true);
    try {
      const { data } = await axios.post(backendUrl + '/admin/add-store', { name, email, address, ownerId }, {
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

  if (saved) return <Navigate to="/admin/stores" />;

  return <section className="mx-auto max-w-md">
    <Link className="text-link mb-4 inline-block" to="/admin/stores">Back</Link>
    <div className="panel p-4 sm:p-6">
      <h1 className="mb-5">Add store</h1>
      {loading && <p role="status">Loading store owners…</p>}
      {loadError && <p role="alert">{loadError}</p>}
      {!loading && !loadError && owners.length === 0 &&
        <p>No owners are available. <Link className="text-link" to="/admin/users/new">Add a store owner</Link> first.</p>}
      {owners.length > 0 && <form className="grid gap-4" onSubmit={handleSubmit} noValidate>
      <label className="block">Name
        <input name="name" autoComplete="name" required />
      </label>
      <label className="block">Email
        <input name="email" type="email" autoComplete="email" required />
      </label>
      <label className="block">Address
        <textarea name="address" rows="3" autoComplete="street-address" required />
      </label>
        <div>
          <label htmlFor="ownerId">Store owner</label>
          <select id="ownerId" name="ownerId" defaultValue="" required>
            <option value="">Select an owner</option>
            {owners.map((owner) => <option key={owner.id} value={owner.id}>{owner.name} ({owner.email})</option>)}
          </select>
        </div>
        <button className="button primary w-full" disabled={busy}>{busy ? 'Saving…' : 'Add store'}</button>
      </form>}
    </div>
  </section>;
}
