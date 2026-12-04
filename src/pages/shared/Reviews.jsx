import { useState } from 'react';
import ConfirmButton from '../../components/ConfirmButton.jsx';
import Field from '../../components/Field.jsx';
import PageHeader from '../../components/PageHeader.jsx';
import { Empty, Loader } from '../../components/Status.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import useAction from '../../hooks/useAction.js';
import useFetch from '../../hooks/useFetch.js';
import useForm from '../../hooks/useForm.js';
import { api } from '../../services/api.js';

function ReviewItem({ review, canEdit, reload }) {
  const [editing, setEditing] = useState(false);
  const { busy, run } = useAction();
  const { values, bind } = useForm({ rating: String(review.rating), comment: review.comment });

  const save = async (event) => {
    event.preventDefault();
    if (await run(() => api.put(`/reviews/${review._id}`, values), 'Review updated')) {
      setEditing(false);
      reload();
    }
  };

  const remove = async () => {
    await run(() => api.delete(`/reviews/${review._id}`), 'Review deleted');
    reload();
  };

  return (
    <article className="panel">
      <h2 className="text-lg">{review.packageId?.title || 'Removed package'}</h2>
      <p className="text-muted">
        {review.userId?.name}, rated {review.rating}/5
      </p>
      {editing ? (
        <form onSubmit={save} className="mt-3 space-y-3">
          <Field
            label="Rating"
            as="select"
            options={['5', '4', '3', '2', '1']}
            {...bind('rating')}
          />
          <Field label="Comment" as="textarea" required minLength={5} {...bind('comment')} />
          <button className="btn" disabled={busy}>
            Save changes
          </button>
        </form>
      ) : (
        <p className="mt-2">{review.comment}</p>
      )}
      <div className="mt-3 flex gap-3">
        {canEdit && (
          <button type="button" className="btn-light" onClick={() => setEditing(!editing)}>
            {editing ? 'Close' : 'Edit'}
          </button>
        )}
        <ConfirmButton label="Delete review" message="This cannot be undone." onConfirm={remove} />
      </div>
    </article>
  );
}

export default function Reviews() {
  const { user } = useAuth();
  const request = useFetch('/reviews');

  return (
    <>
      <PageHeader title={user.role === 'admin' ? 'Review moderation' : 'My reviews'} />
      <Loader request={request}>
        {({ items }) =>
          items.length ? (
            <div className="space-y-4">
              {items.map((review) => (
                <ReviewItem
                  key={review._id}
                  review={review}
                  canEdit={user.role === 'traveller'}
                  reload={request.reload}
                />
              ))}
            </div>
          ) : (
            <Empty message="No reviews yet. You can review a booking once it is completed." />
          )
        }
      </Loader>
    </>
  );
}
