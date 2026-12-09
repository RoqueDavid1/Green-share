import { useState } from 'react';
import LibraryForm from './LibraryForm.jsx';

export default function LibraryManagement({ libraries, setLibraries }) {
  const [editing, setEditing] = useState(null);
  const [adding, setAdding] = useState(false);

  const save = (item) => {
    if (editing) {
      setLibraries(libraries.map((l) => (l.id === editing.id ? { ...l, ...item } : l)));
    } else {
      setLibraries([...libraries, { ...item, id: Date.now() }]);
    }
    setEditing(null);
    setAdding(false);
  };

  const remove = (lib) => {
    if (window.confirm(`Delete "${lib.name}"?`)) {
      setLibraries(libraries.filter((l) => l.id !== lib.id));
    }
  };

  return (
    <section>
      <h2>Library Management</h2>
      {!adding && !editing && <button onClick={() => setAdding(true)}>Add library</button>}
      {(adding || editing) && (
        <LibraryForm
          key={editing?.id ?? 'new'}
          initial={editing}
          onSave={save}
          onCancel={() => { setEditing(null); setAdding(false); }}
        />
      )}
      <table style={{ width: '100%', marginTop: '1rem', textAlign: 'left' }}>
        <thead><tr><th>Name</th><th>Address</th><th>Actions</th></tr></thead>
        <tbody>
          {libraries.length === 0 && <tr><td colSpan="3">No libraries yet.</td></tr>}
          {libraries.map((l) => (
            <tr key={l.id}>
              <td>{l.name}</td>
              <td>{l.address}</td>
              <td>
                <button onClick={() => { setAdding(false); setEditing(l); }}>Edit</button>{' '}
                <button onClick={() => remove(l)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}