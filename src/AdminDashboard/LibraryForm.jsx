import { useState } from 'react';

const empty = { name: '', address: '' };

export default function LibraryForm({ initial, onSave, onCancel }) {
  const [form, setForm] = useState(initial ?? empty);
  const [error, setError] = useState('');

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.address.trim()) {
      setError('Name and address are required.');
      return;
    }
    onSave(form);
  };

  return (
    <form onSubmit={submit} style={{ display: 'grid', gap: '0.5rem', maxWidth: 400, margin: '1rem 0' }}>
      <h3>{initial ? 'Edit library' : 'Add library'}</h3>
      {error && <p role="alert" style={{ color: 'crimson' }}>{error}</p>}
      <label>Name <input name="name" value={form.name} onChange={change} /></label>
      <label>Address <input name="address" value={form.address} onChange={change} /></label>
      <div style={{ display: 'flex', gap: '0.5rem' }}>
        <button type="submit">Save</button>
        <button type="button" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}