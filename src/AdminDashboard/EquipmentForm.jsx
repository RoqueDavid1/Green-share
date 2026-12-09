import { useState } from 'react';

const empty = { name: '', category: '', libraryId: '', status: 'available' };

export default function EquipmentForm({ initial, libraries, onSave, onCancel }) {
  const [form, setForm] = useState(initial ?? empty);
  const [error, setError] = useState('');

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.category.trim() || !form.libraryId) {
      setError('Name, category and library are required.');
      return;
    }
    onSave({ ...form, libraryId: isNaN(form.libraryId) ? form.libraryId : Number(form.libraryId) });
  };

  return (
    <form onSubmit={submit} style={{ display: 'grid', gap: '0.5rem', maxWidth: 400, margin: '1rem 0' }}>
      <h3>{initial ? 'Edit equipment' : 'Add equipment'}</h3>
      {error && <p role="alert" style={{ color: 'crimson' }}>{error}</p>}
      <label>Name <input name="name" value={form.name} onChange={change} /></label>
      <label>Category <input name="category" value={form.category} onChange={change} /></label>
      <label>Library
        <select name="libraryId" value={form.libraryId} onChange={change}>
          <option value="">Select library</option>
          {libraries.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
        </select>
      </label>
      <label>Status
        <select name="status" value={form.status} onChange={change}>
          <option value="available">Available</option>
          <option value="reserved">Reserved</option>
          <option value="maintenance">Maintenance</option>
        </select>
      </label>
      <div style={{ display: 'flex', gap: '0.5rem' }}>
        <button type="submit">Save</button>
        <button type="button" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}