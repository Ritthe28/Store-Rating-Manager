import { useContext, useEffect, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { AppContext } from '../../context/AppContext.jsx';

const columns = [['name', 'Name'], ['email', 'Email'], ['rating', 'Rating']];

// Show the owner's store, average rating, and customer ratings.
export default function Dashboard() {
  const { backendUrl, token } = useContext(AppContext);
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sortField, setSortField] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');

  useEffect(() => {
    // Load the store and all its ratings once.
    async function loadDashboard() {
      try {
        const { data } = await axios.get(backendUrl + '/owner/dashboard', {
          headers: { Authorization: 'Bearer ' + token },
        });
        if (!data.success) return toast.error(data.message);
        setDashboard(data);
      } catch {
        toast.error('Could not load the store dashboard.');
      } finally {
        setLoading(false);
      }
    }

    loadDashboard();
  }, [backendUrl, token]);

  // Switch the sort direction when the same column is clicked again.
  function changeSort(field) {
    if (sortField === field && sortOrder === 'asc') {
      setSortOrder('desc');
    } else {
      setSortOrder('asc');
    }
    setSortField(field);
  }

  if (loading) return <p role="status">Loading store…</p>;
  if (!dashboard) return <h1>My store</h1>;
  if (!dashboard.store) return <>
    <h1 className="mb-5">My store</h1>
    <p className="panel p-4">Your account has no assigned store.</p>
  </>;

  const raters = [...dashboard.raters];

  // Sort a copy of the raters by the selected column.
  raters.sort((first, second) => {
    let comparison;
    if (sortField === 'rating') comparison = first.rating - second.rating;
    else comparison = first[sortField].localeCompare(second[sortField]);
    return sortOrder === 'asc' ? comparison : -comparison;
  });
  const sortArrow = sortOrder === 'asc' ? '↑' : '↓';
  const sortDirection = sortOrder === 'asc' ? 'ascending' : 'descending';

  return <>
    <h1 className="break-words">{dashboard.store.name}</h1>
    <p className="mt-2 break-words text-gray-700">{dashboard.store.address}</p>
    <dl className="my-6 grid gap-4 sm:max-w-xl sm:grid-cols-2">
      <div className="panel p-4">
        <dt>Average rating</dt>
        <dd className="mt-2 text-xl font-semibold">{dashboard.averageRating === null ? 'No ratings' : dashboard.averageRating + ' / 5'}</dd>
      </div>
      <div className="panel p-4">
        <dt>Submitted ratings</dt>
        <dd className="mt-2 text-xl font-semibold">{raters.length}</dd>
      </div>
    </dl>
    <h2 className="mb-3">Customer ratings</h2>
    <div className="panel max-w-full overflow-x-auto overscroll-x-contain" role="region" aria-label="Customers who rated the store" tabIndex={0}>
      <table className="w-full min-w-max text-sm" aria-label="Customer ratings">
        <thead>
          <tr>
            {columns.map(([field, label]) => (
              <th key={field} scope="col" aria-sort={sortField === field ? sortDirection : undefined}>
                <button type="button" className="inline-flex min-h-11 items-center gap-1 rounded px-1 py-1 sm:min-h-8 text-left hover:bg-teal-50 hover:text-teal-800 focus-visible:outline-2 focus-visible:outline-teal-800" onClick={() => changeSort(field)}>
                  {label}
                  <span aria-hidden="true" className={sortField === field ? 'text-teal-800' : 'text-gray-500'}>
                    {sortField === field ? sortArrow : '↕'}
                  </span>
                </button>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {raters.map((customer) => (
            <tr key={customer.id}>
              <td className="max-w-52">{customer.name}</td>
              <td className="max-w-52">{customer.email}</td>
              <td>{customer.rating} / 5</td>
            </tr>
          ))}
          {raters.length === 0 && <tr><td colSpan={3}>No customers have rated this store yet.</td></tr>}
        </tbody>
      </table>
    </div>
  </>;
}
