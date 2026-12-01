import { useContext, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { AppContext } from '../../context/AppContext.jsx';

const roleNames = { admin: 'Administrator', user: 'Customer', owner: 'Store owner' };

// Show one user's profile and store rating if they are an owner.
export default function UserDetails() {
  const { id } = useParams();
  const { backendUrl, token } = useContext(AppContext);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setResult(null);
    setError('');
    setLoading(true);
    const request = new AbortController();

    // Load the user from the ID in the address bar.
    async function loadUser() {
      try {
        const { data } = await axios.get(backendUrl + '/admin/users/' + encodeURIComponent(id), {
          headers: { Authorization: 'Bearer ' + token },
          signal: request.signal,
        });
        if (!data.success) {
          setError(data.message);
          return toast.error(data.message);
        }
        setResult(data);
      } catch {
        if (request.signal.aborted) return;
        setError('Could not load this user.');
        toast.error('Could not load this user.');
      } finally {
        if (!request.signal.aborted) setLoading(false);
      }
    }

    loadUser();
    // Cancel the request if the address changes.
    return () => request.abort();
  }, [backendUrl, token, id]);

  return <section className="mx-auto max-w-lg">
    <Link className="text-link mb-4 inline-block" to="/admin/users">Back</Link>
    <div className="panel p-4 sm:p-6">
      <h1 className="mb-5">User details</h1>
      {loading && <p role="status">Loading user…</p>}
      {error && <p role="alert">{error}</p>}
      {result && <dl className="grid gap-2 wrap-anywhere sm:grid-cols-[8rem_minmax(0,1fr)] sm:gap-3">
        <dt className="font-medium">Name</dt><dd>{result.user.name}</dd>
        <dt className="font-medium">Email</dt><dd>{result.user.email}</dd>
        <dt className="font-medium">Address</dt><dd>{result.user.address}</dd>
        <dt className="font-medium">Role</dt><dd>{roleNames[result.user.role]}</dd>
        {result.user.role === 'owner' && <>
          <dt className="font-medium">Store</dt><dd>{result.ownerStore?.name || 'Unassigned'}</dd>
          <dt className="font-medium">Store rating</dt>
          <dd>{result.ownerStore?.averageRating == null ? 'No ratings' : result.ownerStore.averageRating + ' / 5'}</dd>
        </>}
      </dl>}
    </div>
  </section>;
}
