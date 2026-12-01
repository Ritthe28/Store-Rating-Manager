import { useContext, useEffect, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { AppContext } from '../../context/AppContext.jsx';

// Show the three platform totals.
export default function Dashboard() {
  const { backendUrl, token } = useContext(AppContext);
  const [totals, setTotals] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Load the dashboard totals from the server.
    async function loadTotals() {
      try {
        const { data } = await axios.get(backendUrl + '/admin/dashboard', {
          headers: { Authorization: 'Bearer ' + token },
        });
        if (!data.success) return toast.error(data.message);
        setTotals(data);
      } catch {
        toast.error('Could not load the dashboard.');
      } finally {
        setLoading(false);
      }
    }

    loadTotals();
  }, [backendUrl, token]);

  return <>
    <h1 className="mb-5">Dashboard</h1>
    {loading && <p role="status">Loading dashboard…</p>}
    {totals && <dl className="grid gap-4 sm:grid-cols-3">
      <div className="panel p-5">
        <dt>Total users</dt>
        <dd className="mt-2 text-2xl font-semibold">{totals.totalUsers}</dd>
      </div>
      <div className="panel p-5">
        <dt>Total stores</dt>
        <dd className="mt-2 text-2xl font-semibold">{totals.totalStores}</dd>
      </div>
      <div className="panel p-5">
        <dt>Total ratings</dt>
        <dd className="mt-2 text-2xl font-semibold">{totals.totalRatings}</dd>
      </div>
    </dl>}
  </>;
}
