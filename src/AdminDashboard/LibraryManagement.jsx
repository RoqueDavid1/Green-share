import { useState } from 'react';
import LibraryForm from './LibraryForm.jsx';
import { collection, addDoc, updateDoc, deleteDoc, doc } from 'firebase/firestore';
import { db } from '../firebase.js';

export default function LibraryManagement({ libraries, setLibraries, equipment }) {
  const [editing, setEditing] = useState(null);
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState('');

  const save = async (item) => {
    try {
      setError('');

      if (editing) {
        await updateDoc(doc(db, 'libraries', editing.id), item);

        setLibraries(libraries.map((l) =>
          l.id === editing.id ? { ...l, ...item } : l
        ));
      } else {
        const result = await addDoc(collection(db, 'libraries'), item);

        setLibraries([...libraries, { ...item, id: result.id }]);
      }

      setEditing(null);
      setAdding(false);
    } catch (err) {
      console.error('Error saving library:', err);
      setError('Could not save library. Please try again.');
    }
  };

  const remove = async (lib) => {
    const hasEquipment = equipment?.some(
      (e) => String(e.libraryId).trim() === String(lib.id).trim()
    );

    if (hasEquipment) {
      setError('This library still has equipment assigned. Move or delete its equipment first.');
      return;
    }

    if (!window.confirm(`Delete "${lib.name}"?`)) return;

    try {
      await deleteDoc(doc(db, 'libraries', lib.id));

      setLibraries(libraries.filter((l) => l.id !== lib.id));
      setError('');
    } catch (err) {
      console.error('Error deleting library:', err);
      setError('Could not delete library. Please try again.');
    }
  };

  return (
    <section>
      <h2>Library Management</h2>

      {error && <p role="alert" style={{ color: 'crimson' }}>{error}</p>}

      {!adding && !editing && (
        <button onClick={() => setAdding(true)}>Add library</button>
      )}

      {(adding || editing) && (
        <LibraryForm
          key={editing?.id ?? 'new'}
          initial={editing}
          onSave={save}
          onCancel={() => {
            setEditing(null);
            setAdding(false);
          }}
        />
      )}

      <table style={{ width: '100%', marginTop: '1rem', textAlign: 'left' }}>
        <thead>
          <tr>
            <th>Name</th>
            <th>Address</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {libraries.length === 0 && (
            <tr><td colSpan="3">No libraries yet.</td></tr>
          )}

          {libraries.map((l) => (
            <tr key={l.id}>
              <td>{l.name}</td>
              <td>{l.address}</td>
              <td>
                <button onClick={() => {
                  setAdding(false);
                  setEditing(l);
                  setError('');
                }}>
                  Edit
                </button>{' '}

                <button onClick={() => remove(l)}>
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}