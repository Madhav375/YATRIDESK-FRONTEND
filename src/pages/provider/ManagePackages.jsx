import { Link } from 'react-router-dom';
import ConfirmButton from '../../components/ConfirmButton.jsx';
import PageHeader from '../../components/PageHeader.jsx';
import { Badge, Empty, Loader } from '../../components/Status.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import useAction from '../../hooks/useAction.js';
import useFetch from '../../hooks/useFetch.js';
import { api } from '../../services/api.js';
import { money } from '../../utils/format.js';

export default function ManagePackages() {
  const { user } = useAuth();
  const { run } = useAction();
  const request = useFetch('/packages/manage');

  const remove = async (id) => {
    await run(() => api.delete(`/packages/${id}`), 'Package deleted');
    request.reload();
  };

  return (
    <>
      <PageHeader
        title={user.role === 'admin' ? 'All packages' : 'My packages'}
        to="/dashboard/packages/new"
        action="Add package"
      />
      <Loader request={request}>
        {({ items }) =>
          items.length ? (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Destination</th>
                    <th>Price</th>
                    <th>Seats</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item) => (
                    <tr key={item._id}>
                      <td>
                        <Link className="link" to={`/packages/${item._id}`}>
                          {item.title}
                        </Link>
                        {user.role === 'admin' && (
                          <span className="block text-sm text-muted">
                            {item.providerId?.companyName || item.providerId?.name}
                          </span>
                        )}
                      </td>
                      <td>{item.destinationId?.name}</td>
                      <td>{money(item.price)}</td>
                      <td>{item.capacity}</td>
                      <td>
                        <Badge value={item.status} />
                      </td>
                      <td>
                        <div className="flex gap-2">
                          <Link className="btn-light" to={`/dashboard/packages/${item._id}/edit`}>
                            Edit
                          </Link>
                          <ConfirmButton
                            label="Delete"
                            message={`Delete ${item.title}?`}
                            onConfirm={() => remove(item._id)}
                          />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <Empty
              message="No packages yet."
              to="/dashboard/packages/new"
              action="Add your first package"
            />
          )
        }
      </Loader>
    </>
  );
}
