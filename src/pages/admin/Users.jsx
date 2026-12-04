import { useState } from 'react';
import ConfirmButton from '../../components/ConfirmButton.jsx';
import Field from '../../components/Field.jsx';
import PageHeader from '../../components/PageHeader.jsx';
import Pagination from '../../components/Pagination.jsx';
import { Badge, Empty, Loader } from '../../components/Status.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import useAction from '../../hooks/useAction.js';
import useFetch from '../../hooks/useFetch.js';
import { api } from '../../services/api.js';
import { query } from '../../utils/format.js';

export default function Users() {
  const { user: me } = useAuth();
  const { run } = useAction();
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const request = useFetch(`/users?${query({ search, page })}`);

  const update = async (id, body) => {
    await run(() => api.patch(`/users/${id}`, body), 'User updated');
    request.reload();
  };

  return (
    <>
      <PageHeader title="Users" />
      <Field
        label="Search by name or email"
        className="mb-4 max-w-sm"
        value={search}
        onChange={(event) => {
          setSearch(event.target.value);
          setPage(1);
        }}
      />
      <Loader request={request}>
        {(data) =>
          data.items.length ? (
            <>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Role</th>
                      <th>Account</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.items.map((item) => (
                      <tr key={item._id}>
                        <td>
                          {item.name}
                          <span className="block text-sm text-muted">{item.email}</span>
                        </td>
                        <td>
                          <select
                            className="input mt-0 w-auto"
                            aria-label={`Role of ${item.name}`}
                            value={item.role}
                            disabled={item._id === me._id}
                            onChange={(event) => update(item._id, { role: event.target.value })}
                          >
                            <option value="traveller">Traveller</option>
                            <option value="provider">Provider</option>
                            <option value="admin">Admin</option>
                          </select>
                        </td>
                        <td>
                          <Badge value={item.isActive ? 'active' : 'deactivated'} />
                        </td>
                        <td>
                          {item._id === me._id && <span className="text-muted">You</span>}
                          {item._id !== me._id && item.isActive && (
                            <ConfirmButton
                              label="Deactivate"
                              message={`${item.name} will not be able to log in.`}
                              onConfirm={() => update(item._id, { isActive: false })}
                            />
                          )}
                          {!item.isActive && (
                            <button
                              type="button"
                              className="btn-light"
                              onClick={() => update(item._id, { isActive: true })}
                            >
                              Reactivate
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <Pagination page={data.page} pages={data.pages} onChange={setPage} />
            </>
          ) : (
            <Empty message="No users match this search." />
          )
        }
      </Loader>
    </>
  );
}
