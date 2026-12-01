import { useContext, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { AppContext } from '../../context/AppContext.jsx';

const roleNames = { admin: 'Administrator', user: 'Customer', owner: 'Store owner' };
const columns = [['name', 'Name'], ['email', 'Email'], ['address', 'Address'], ['role', 'Role']];

// Show all users and let the administrator search and sort them.
export default function Users() {
  const { backendUrl, token } = useContext(AppContext);
  const [userList, setUserList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({});
  const [sortField, setSortField] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');

  useEffect(() => {
    // Load the full user list for local filtering and sorting.
    async function loadUsers() {
      try {
        const { data } = await axios.get(backendUrl + '/admin/users', {
          headers: { Authorization: 'Bearer ' + token },
        });
        if (!data.success) return toast.error(data.message);
        setUserList(data.users);
      } catch {
        toast.error('Could not load users.');
      } finally {
        setLoading(false);
      }
    }

    loadUsers();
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

  const visibleUsers = userList.filter((user) => {
    return user.name.toLowerCase().includes(filters.name || '') &&
      user.email.toLowerCase().includes(filters.email || '') &&
      user.address.toLowerCase().includes(filters.address || '') &&
      (!filters.role || user.role === filters.role);
  });

  // Compare the values in the selected column.
  visibleUsers.sort((first, second) => {
    let firstValue = first[sortField];
    let secondValue = second[sortField];
    if (sortField === 'role') {
      firstValue = roleNames[first.role];
      secondValue = roleNames[second.role];
    }
    const comparison = firstValue.localeCompare(secondValue);
    if (comparison === 0) return first.id - second.id;
    return sortOrder === 'asc' ? comparison : -comparison;
  });
  const sortArrow = sortOrder === 'asc' ? '↑' : '↓';
  const sortDirection = sortOrder === 'asc' ? 'ascending' : 'descending';

  return <>
    <div className="mb-5 flex items-center justify-between gap-3">
      <h1>Users</h1>
      <Link className="button primary" to="/admin/users/new">Add user</Link>
    </div>
    <div className="panel">
      <form className="flex flex-col gap-3 border-b p-3 sm:flex-row sm:flex-wrap sm:items-end sm:p-4" aria-label="Search filters" onSubmit={search} onReset={clearFilters}>
        <label className="w-full sm:w-36">Name<input type="search" name="name" /></label>
        <label className="w-full sm:w-36">Email<input type="search" name="email" /></label>
        <label className="w-full sm:w-36">Address<input type="search" name="address" /></label>
        <div className="w-full sm:w-36">
          <label htmlFor="user-role">Role</label>
          <select id="user-role" name="role">
            <option value="">All roles</option>
            <option value="admin">Administrator</option>
            <option value="user">Customer</option>
            <option value="owner">Store owner</option>
          </select>
        </div>
        <div className="flex gap-2">
          <button className="button primary flex-1 sm:flex-none" type="submit">Search</button>
          <button className="button flex-1 sm:flex-none" type="reset">Clear</button>
        </div>
      </form>
      <div className="max-w-full overflow-x-auto overscroll-x-contain" role="region" aria-label="Registered users" tabIndex={0}>
        <table className="w-full min-w-max text-sm" aria-label="Registered users" aria-busy={loading}>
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
              <th scope="col">Details</th>
            </tr>
          </thead>
          <tbody>
            {visibleUsers.map((user) => (
              <tr key={user.id}>
                <td className="max-w-52">{user.name}</td>
                <td className="max-w-52">{user.email}</td>
                <td className="max-w-xs">{user.address}</td>
                <td>{roleNames[user.role]}</td>
                <td><Link className="text-link whitespace-nowrap" to={'/admin/users/' + user.id} aria-label={'View details for ' + user.name}>View details</Link></td>
              </tr>
            ))}
            {visibleUsers.length === 0 && <tr><td colSpan={5}>{loading ? 'Loading…' : 'No users found.'}</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  </>;
}
