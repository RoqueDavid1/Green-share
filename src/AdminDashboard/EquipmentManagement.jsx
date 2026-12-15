import { useState } from 'react';
import EquipmentForm from './EquipmentForm.jsx';
import { collection, addDoc, updateDoc, deleteDoc, doc } from 'firebase/firestore';
import { db } from '../firebase.js';

export default function EquipmentManagement({ equipment, setEquipment, libraries }) {
  const [editing, setEditing] = useState(null);
  const [adding, setAdding] = useState(false);

  const libName = (id) => {
    const equipmentLibraryId = String(id ?? '').trim();

    const library = libraries.find(
      (l) => String(l.id ?? '').trim() === equipmentLibraryId
    );

    return library?.name?.trim() || 'Unknown';
  };

  const save = async (item) => {
    try {
      if (editing) {
        await updateDoc(doc(db, 'equipment', editing.id), item);

        setEquipment(equipment.map((e) =>
          e.id === editing.id ? { ...e, ...item } : e
        ));
      } else {
        const result = await addDoc(collection(db, 'equipment'), item);

        setEquipment([...equipment, { ...item, id: result.id }]);
      }

      setEditing(null);
      setAdding(false);
    } catch (error) {
      console.error('Error saving equipment:', error);
      alert('Could not save equipment. Please try again.');
    }
  };

  const remove = async (item) => {
    if (!window.confirm(`Delete "${item.name}"?`)) return;

    try {
      await deleteDoc(doc(db, 'equipment', item.id));

      setEquipment(equipment.filter((e) => e.id !== item.id));
    } catch (error) {
      console.error('Error deleting equipment:', error);
      alert('Could not delete equipment. Please try again.');
    }
  };

  const displayStatus = (item) => {
  const status = String(item.status ?? '').toLowerCase();

  if (status === 'available') return 'Available';
  if (status === 'reserved') return 'Reserved';
  if (status === 'maintenance') return 'Maintenance';

  // Support older equipment records
  if (item.available !== undefined) {
    return Number(item.available) > 0 ? 'Available' : 'Unavailable';
  }

  return 'Unknown';
};

  return (
    <section>
      <h2>Equipment Management</h2>

      {!adding && !editing && (
        <button onClick={() => setAdding(true)}>Add equipment</button>
      )}

      {(adding || editing) && (
        <EquipmentForm
          key={editing?.id ?? 'new'}
          initial={editing}
          libraries={libraries}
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
            <th>Category</th>
            <th>Library</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {equipment.length === 0 && (
            <tr>
              <td colSpan="5">No equipment yet.</td>
            </tr>
          )}

          {equipment.map((e) => (
            <tr key={e.id}>
              <td>{e.name}</td>
              <td>{e.category}</td>
              <td>{libName(e.libraryId)}</td>
              <td>{displayStatus(e)}</td>
              <td>
                <button onClick={() => {
                  setAdding(false);
                  setEditing(e);
                }}>
                  Edit
                </button>{' '}
                <button onClick={() => remove(e)}>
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