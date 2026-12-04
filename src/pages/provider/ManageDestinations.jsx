import { useState } from 'react';
import { Link } from 'react-router-dom';
import ConfirmButton from '../../components/ConfirmButton.jsx';
import PageHeader from '../../components/PageHeader.jsx';
import Pagination from '../../components/Pagination.jsx';
import { Empty, Loader } from '../../components/Status.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import useAction from '../../hooks/useAction.js';
import useFetch from '../../hooks/useFetch.js';
import { api } from '../../services/api.js';

export default function ManageDestinations() {
  const { user } = useAuth();
  const { run } = useAction();
  const [page, setPage] = useState(1);
  const request = useFetch(`/destinations?limit=10&page=${page}`);

  const remove = async (id) => {
    await run(() => api.delete(`/destinations/${id}`), 'Destination deleted');
    request.reload();
  };

  return (
    <>
      <PageHeader
        title={user.role === 'admin' ? 'Manage destinations' : 'My destinations'}
        to="/dashboard/destinations/new"
        action="Add destination"
      />
      {user.role === 'admin' && (
        <p className="mb-5 max-w-2xl text-muted">Add places to the travel catalogue, update destination information, or remove places that are no longer offered.</p>
      )}
      <Loader request={request}>
        {(data) =>
          data.items.length ? (
            <>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Location</th>
                      <th>Category</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.items.map((item) => (
                      <tr key={item._id}>
                        <td>
                          <Link className="link" to={`/destinations/${item._id}`}>
                            {item.name}
                          </Link>
                        </td>
                        <td>{item.location}</td>
                        <td>{item.category}</td>
                        <td>
                          {user.role === 'admin' || item.createdBy === user._id ? (
                            <div className="flex gap-2">
                              <Link
                                className="btn-light"
                                to={`/dashboard/destinations/${item._id}/edit`}
                              >
                                Edit
                              </Link>
                              <ConfirmButton
                                label="Delete"
                                message={`Delete ${item.name}?`}
                                onConfirm={() => remove(item._id)}
                              />
                            </div>
                          ) : (
                            <span className="text-muted">View only</span>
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
            <Empty message="No destinations yet." />
          )
        }
      </Loader>
    </>
  );
}
