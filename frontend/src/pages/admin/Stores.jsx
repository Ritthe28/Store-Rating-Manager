import { useContext, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { AppContext } from '../../context/AppContext.jsx';

const columns = [['name', 'Name'], ['email', 'Email'], ['address', 'Address'], ['averageRating', 'Rating']];

// Show all stores and let the administrator search and sort them.
export default function Stores() {
  const { backendUrl, token } = useContext(AppContext);
  const [storeList, setStoreList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({});
  const [sortField, setSortField] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');

  useEffect(() => {
    // Load the full store list and its owner roles.
    async function loadStores() {
      try {
        const { data } = await axios.get(backendUrl + '/admin/stores', {
          headers: { Authorization: 'Bearer ' + token },
          params: { includeOwnerRole: 'true' },
        });
        if (!data.success) return toast.error(data.message);
        setStoreList(data.stores);
      } catch {
        toast.error('Could not load stores.');
      } finally {
        setLoading(false);
      }
    }

    loadStores();
  }, [backendUrl, token]);

  // Apply the values entered in the search form.
  function search(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setFilters({
      name: form.get('name').trim().toLowerCase(),
      email: form.get('email').trim().toLowerCase(),
      address: form.get('address').trim().toLowerCase(),
      role: form.get('role'),
    });
  }

  // Restore the full list without changing the current sort.
  function clearFilters() {
    setFilters({});
  }

  // Switch the sort direction when the same column is clicked again.
  function changeSort(field) {
    if (sortField === field && sortOrder === 'asc') {
      setSortOrder('desc');
    } else {
      setSortOrder('asc');
    }
    setSortField(field);
  }

  const visibleStores = storeList.filter((store) => {
    return store.name.toLowerCase().includes(filters.name || '') &&
      store.email.toLowerCase().includes(filters.email || '') &&
      store.address.toLowerCase().includes(filters.address || '') &&
      (!filters.role || store.ownerRole === filters.role);
  });

  // Compare ratings as numbers and leave unrated stores at the end.
  visibleStores.sort((first, second) => {
    const firstValue = first[sortField];
    const secondValue = second[sortField];
    if (firstValue === secondValue) return first.id - second.id;
    if (firstValue === null) return 1;
    if (secondValue === null) return -1;

    let comparison;
    if (sortField === 'averageRating') comparison = firstValue - secondValue;
    else comparison = firstValue.localeCompare(secondValue);
    return sortOrder === 'asc' ? comparison : -comparison;
  });
  const sortArrow = sortOrder === 'asc' ? '↑' : '↓';
  const sortDirection = sortOrder === 'asc' ? 'ascending' : 'descending';

  return <>
    <div className="mb-5 flex items-center justify-between gap-3">
      <h1>Stores</h1>
      <Link className="button primary" to="/admin/stores/new">Add store</Link>
    </div>
    <div className="panel">
      <form className="flex flex-col gap-3 border-b p-3 sm:flex-row sm:flex-wrap sm:items-end sm:p-4" aria-label="Search filters" onSubmit={search} onReset={clearFilters}>
        <label className="w-full sm:w-36">Name<input type="search" name="name" /></label>
        <label className="w-full sm:w-36">Email<input type="search" name="email" /></label>
        <label className="w-full sm:w-36">Address<input type="search" name="address" /></label>
        <div className="w-full sm:w-36">
          <label htmlFor="store-role">Role</label>
          <select id="store-role" name="role">
            <option value="">All roles</option>
            <option value="owner">Store owner</option>
          </select>
        </div>
        <div className="flex gap-2">
          <button className="button primary flex-1 sm:flex-none" type="submit">Search</button>
          <button className="button flex-1 sm:flex-none" type="reset">Clear</button>
        </div>
      </form>
      <div className="max-w-full overflow-x-auto overscroll-x-contain" role="region" aria-label="Registered stores" tabIndex={0}>
        <table className="w-full min-w-max text-sm" aria-label="Registered stores" aria-busy={loading}>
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
            {visibleStores.map((store) => (
              <tr key={store.id}>
                <td className="max-w-52">{store.name}</td>
                <td className="max-w-52">{store.email}</td>
                <td className="max-w-xs">{store.address}</td>
                <td>{store.averageRating === null ? 'No ratings' : store.averageRating + ' / 5'}</td>
              </tr>
            ))}
            {visibleStores.length === 0 && <tr><td colSpan={4}>{loading ? 'Loading…' : 'No stores found.'}</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  </>;
}
