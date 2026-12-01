import { useContext, useEffect, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { AppContext } from '../../context/AppContext.jsx';

const columns = [['name', 'Store name'], ['address', 'Address'], ['averageRating', 'Overall rating'], ['myRating', 'Your rating']];

// Show stores and let the customer add or update a rating.
export default function Stores() {
  const { backendUrl, token } = useContext(AppContext);
  const [storeList, setStoreList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savingStores, setSavingStores] = useState([]);
  const [refresh, setRefresh] = useState(0);
  const [filters, setFilters] = useState({});
  const [sortField, setSortField] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');

  useEffect(() => {
    const request = new AbortController();

    // Load the full list when the page opens or a rating is saved.
    async function loadStores() {
      try {
        const { data } = await axios.get(backendUrl + '/user/stores', {
          headers: { Authorization: 'Bearer ' + token },
          signal: request.signal,
        });
        if (!data.success) return toast.error(data.message);
        setStoreList(data.stores);
      } catch {
        if (!request.signal.aborted) toast.error('Could not load stores.');
      } finally {
        if (!request.signal.aborted) setLoading(false);
      }
    }

    loadStores();
    // Cancel an older request before fetching the updated list.
    return () => request.abort();
  }, [backendUrl, token, refresh]);

  // Search the loaded stores by name and address.
  function search(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setFilters({ name: form.get('name').trim().toLowerCase(), address: form.get('address').trim().toLowerCase() });
  }

  // Restore the full list.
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

  // Save the selected rating, then refresh the averages.
  async function saveRating(event, storeId) {
    event.preventDefault();
    const rating = Number(new FormData(event.currentTarget).get('rating'));
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return toast.error('Choose a rating from 1 to 5.');
    }

    setSavingStores((stores) => [...stores, storeId]);
    try {
      const { data } = await axios.post(backendUrl + '/user/rate', { storeId, rating }, {
        headers: { Authorization: 'Bearer ' + token },
      });
      if (!data.success) return toast.error(data.message);
      toast.success(data.message);
      setRefresh((number) => number + 1);
    } catch {
      toast.error('Could not save the rating.');
    } finally {
      setSavingStores((stores) => stores.filter((id) => id !== storeId));
    }
  }

  const visibleStores = storeList.filter((store) => {
    return store.name.toLowerCase().includes(filters.name || '') &&
      store.address.toLowerCase().includes(filters.address || '');
  });

  // Compare the selected column and put empty ratings last.
  visibleStores.sort((first, second) => {
    const firstValue = first[sortField];
    const secondValue = second[sortField];
    if (firstValue === secondValue) return first.id - second.id;
    if (firstValue === null) return 1;
    if (secondValue === null) return -1;

    let comparison;
    if (sortField === 'averageRating' || sortField === 'myRating') comparison = firstValue - secondValue;
    else comparison = firstValue.localeCompare(secondValue);
    return sortOrder === 'asc' ? comparison : -comparison;
  });
  const sortArrow = sortOrder === 'asc' ? '↑' : '↓';
  const sortDirection = sortOrder === 'asc' ? 'ascending' : 'descending';

  return <>
    <h1 className="mb-5">Stores</h1>
    <div className="panel">
      <form className="flex flex-col gap-3 border-b p-3 sm:flex-row sm:flex-wrap sm:items-end sm:p-4" aria-label="Search filters" onSubmit={search} onReset={clearFilters}>
        <label className="w-full sm:w-48">Name<input type="search" name="name" /></label>
        <label className="w-full sm:w-48">Address<input type="search" name="address" /></label>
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
              <th scope="col">Rate store</th>
            </tr>
          </thead>
          <tbody>
            {visibleStores.map((store) => {
              const saving = savingStores.includes(store.id);
              let buttonText = store.myRating === null ? 'Rate' : 'Update';
              if (saving) buttonText = 'Saving…';
              return <tr key={store.id}>
                <td className="max-w-52">{store.name}</td>
                <td className="max-w-xs">{store.address}</td>
                <td>{store.averageRating === null ? 'No ratings' : store.averageRating + ' / 5'}</td>
                <td>{store.myRating === null ? 'Unrated' : store.myRating + ' / 5'}</td>
                <td>
                  <form className="flex items-center gap-2" key={store.myRating} onSubmit={(event) => saveRating(event, store.id)}>
                    <select className="mt-0 w-auto" name="rating" aria-label={'Rating for ' + store.name}
                      defaultValue={store.myRating ?? ''} disabled={saving}>
                      <option value="">Select</option>
                      {[1, 2, 3, 4, 5].map((rating) => <option key={rating} value={rating}>{rating} / 5</option>)}
                    </select>
                    <button className="button" type="submit" disabled={saving}>{buttonText}</button>
                  </form>
                </td>
              </tr>;
            })}
            {visibleStores.length === 0 && <tr><td colSpan={5}>{loading ? 'Loading…' : 'No stores found.'}</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  </>;
}
