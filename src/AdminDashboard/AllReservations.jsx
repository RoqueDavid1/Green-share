import { useState } from 'react';

export default function AllReservations({ reservations, setReservations, equipment }) {
  const [filter, setFilter] = useState('all');

  const equipName = (r) =>
    equipment.find((e) => String(e.id) === String(r.equipmentId))?.name ?? r.equipmentName ?? 'Unknown';

  const shown = filter === 'all' ? reservations : reservations.filter((r) => r.status === filter);

  const setStatus = (id, status) =>
    setReservations(reservations.map((r) => (r.id === id ? { ...r, status } : r)));

  return (
    <section>
      <h2>All Reservations</h2>
      <label>Filter{' '}
        <select value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="all">All</option>
          <option value="pending">Pending</option>
          <option value="active">Active</option>
          <option value="returned">Returned</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </label>
      <table style={{ width: '100%', marginTop: '1rem', textAlign: 'left' }}>
        <thead><tr><th>Equipment</th><th>Worker</th><th>Date</th><th>Status</th><th>Actions</th></tr></thead>
        <tbody>
          {shown.length === 0 && <tr><td colSpan="5">No reservations found.</td></tr>}
          {shown.map((r) => (
            <tr key={r.id}>
              <td>{equipName(r)}</td>
              <td>{r.workerName ?? r.worker ?? '-'}</td>
              <td>{r.date ?? r.startDate ?? '-'}</td>
              <td>{r.status}</td>
              <td>
                <button onClick={() => setStatus(r.id, 'returned')}>Mark returned</button>{' '}
                <button onClick={() => setStatus(r.id, 'cancelled')}>Cancel</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}