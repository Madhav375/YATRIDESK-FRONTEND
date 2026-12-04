import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import ConfirmButton from '../../components/ConfirmButton.jsx';
import Field from '../../components/Field.jsx';
import { Badge, Loader } from '../../components/Status.jsx';
import useAction from '../../hooks/useAction.js';
import useFetch from '../../hooks/useFetch.js';
import useForm from '../../hooks/useForm.js';
import { api } from '../../services/api.js';
import { date, dayCount } from '../../utils/format.js';

const BLANK = { dayNumber: '1', time: '', title: '', location: '', notes: '' };

function ActivityForm({ days, item, onSubmit, onCancel, busy }) {
  const { values, setValues, bind } = useForm(
    item ? { ...BLANK, ...item, dayNumber: String(item.dayNumber) } : BLANK
  );

  const submit = async (event) => {
    event.preventDefault();
    const saved = await onSubmit(values);
    if (saved && !item) setValues({ ...BLANK, dayNumber: values.dayNumber });
  };

  return (
    <form onSubmit={submit} className="panel grid gap-3 sm:grid-cols-2">
      <h2 className="sm:col-span-2">{item ? 'Edit activity' : 'Add an activity'}</h2>
      <Field
        label="Day"
        as="select"
        options={Array.from({ length: days }, (_, i) => [String(i + 1), `Day ${i + 1}`])}
        {...bind('dayNumber')}
      />
      <Field label="Time" type="time" {...bind('time')} />
      <Field label="Activity" required {...bind('title')} />
      <Field label="Place" {...bind('location')} />
      <Field label="Notes" className="sm:col-span-2" maxLength={500} {...bind('notes')} />
      <div className="flex gap-3 sm:col-span-2">
        <button className="btn" disabled={busy}>
          {item ? 'Save activity' : 'Add activity'}
        </button>
        {item && (
          <button type="button" className="btn-light" onClick={onCancel}>
            Cancel edit
          </button>
        )}
      </div>
    </form>
  );
}

export default function TripDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const request = useFetch(`/trips/${id}`);
  const { busy, run } = useAction();
  const [editing, setEditing] = useState(null);

  // Every itinerary request returns the updated list.
  const changeItinerary = async (task, message) => {
    const data = await run(task, message);
    if (data) request.setData({ ...request.data, itinerary: data.itinerary });
    return data;
  };

  const save = async (values) => {
    const saved = await changeItinerary(
      () =>
        editing
          ? api.put(`/trips/${id}/items/${editing._id}`, values)
          : api.post(`/trips/${id}/items`, values),
      editing ? 'Activity updated' : 'Activity added'
    );
    if (saved) setEditing(null);
    return saved;
  };

  const deleteTrip = async () => {
    if (await run(() => api.delete(`/trips/${id}`), 'Trip deleted')) navigate('/dashboard/trips');
  };

  return (
    <Loader request={request}>
      {({ trip, itinerary, bookings }) => {
        const days = dayCount(trip.startDate, trip.endDate);
        return (
          <>
            <h1>{trip.title}</h1>
            <p className="text-muted">
              {trip.destinationId?.name}, {date(trip.startDate)} to {date(trip.endDate)},{' '}
              {trip.travellers} traveller(s)
            </p>
            {trip.notes && <p className="mt-2">{trip.notes}</p>}
            <div className="mt-4 flex flex-wrap gap-3">
              <Link className="btn" to={`/destinations/${trip.destinationId?._id}`}>
                Find packages
              </Link>
              <Link className="btn-light" to={`/dashboard/trips/${id}/edit`}>
                Edit trip
              </Link>
              <ConfirmButton
                label="Delete trip"
                message="The itinerary will be deleted. Bookings are kept."
                onConfirm={deleteTrip}
              />
            </div>

            {bookings.length > 0 && (
              <div className="panel mt-6">
                <h2 className="mb-2">Linked bookings</h2>
                {bookings.map((booking) => (
                  <p key={booking._id} className="flex flex-wrap gap-2 py-1">
                    <Link className="link" to={`/dashboard/bookings/${booking._id}`}>
                      {booking.bookingRef}
                    </Link>
                    {booking.packageTitle}
                    <Badge value={booking.status} />
                  </p>
                ))}
              </div>
            )}

            <h2 className="mt-8 mb-3 text-2xl">Itinerary</h2>
            <ol className="space-y-5">
              {Array.from({ length: days }, (_, index) => {
                const day = index + 1;
                const list = itinerary.filter((item) => item.dayNumber === day);
                return (
                  <li key={day} className="border-l-4 border-marigold pl-4">
                    <h3 className="text-lg">Day {day}</h3>
                    {!list.length && <p className="text-muted">Nothing planned yet.</p>}
                    {list.map((item, position) => (
                      <div
                        key={item._id}
                        className="mt-2 flex flex-wrap items-center justify-between gap-3 rounded-md border border-line bg-white p-3"
                      >
                        <div>
                          <p className="font-semibold">
                            {item.time && `${item.time}, `}
                            {item.title}
                          </p>
                          <p className="text-muted">
                            {[item.location, item.notes].filter(Boolean).join('. ')}
                          </p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {['up', 'down'].map((direction) => (
                            <button
                              key={direction}
                              type="button"
                              className="btn-light"
                              disabled={
                                busy ||
                                (direction === 'up' ? position === 0 : position === list.length - 1)
                              }
                              onClick={() =>
                                changeItinerary(() =>
                                  api.patch(`/trips/${id}/items/${item._id}/move`, { direction })
                                )
                              }
                            >
                              Move {direction}
                            </button>
                          ))}
                          <button
                            type="button"
                            className="btn-light"
                            onClick={() => setEditing(item)}
                          >
                            Edit
                          </button>
                          <ConfirmButton
                            label="Delete"
                            message={`Remove "${item.title}" from the itinerary.`}
                            onConfirm={() =>
                              changeItinerary(
                                () => api.delete(`/trips/${id}/items/${item._id}`),
                                'Activity deleted'
                              )
                            }
                          />
                        </div>
                      </div>
                    ))}
                  </li>
                );
              })}
            </ol>

            <div className="mt-8">
              <ActivityForm
                key={editing?._id || 'new'}
                days={days}
                item={editing}
                busy={busy}
                onSubmit={save}
                onCancel={() => setEditing(null)}
              />
            </div>
          </>
        );
      }}
    </Loader>
  );
}
