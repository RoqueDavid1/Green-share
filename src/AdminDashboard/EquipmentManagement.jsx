import { useState } from 'react';
import EquipmentForm from './EquipmentForm.jsx';

export default function EquipmentManagement({ equipment, setEquipment, libraries }) {
  const [editing, setEditing] = useState(null);
  const [adding, setAdding] = useState(false);

  const libName = (id) => libraries.find((l) => String(l.id) === String(id))?.name ?? 'Unknown';

  const save = (item) => {
    if (editing) {
      setEquipment(equipment.map((e) => (e.id === editing.id ? { ...e, ...item } : e)));
    } else {
      setEquipment([...equipment, { ...item, id: Date.now() }]);
    }
    setEditing(null);
    setAdding(false);
  };

  const remove = (item) => {
    if (window.confirm(`Delete "${item.name}"?`)) {
      setEquipment(equipment.filter((e) => e.id !== item.id));
    }
  };

  return (
    <section>
      <h2>Equipment Management</h2>
      {!adding && !editing && <button onClick={() => setAdding(true)}>Add equipment</button>}
      {(adding || editing) && (
        <EquipmentForm
          key={editing?.id ?? 'new'}
          initial={editing}
          libraries={libraries}
          onSave={save}
          onCancel={() => { setEditing(null); setAdding(false); }}
        />
      )}
      <table style={{ width: '100%', marginTop: '1rem', textAlign: 'left' }}>
        <thead>
          <tr><th>Name</th><th>Category</th><th>Library</th><th>Status</th><th>Actions</th></tr>
        </thead>
        <tbody>
          {equipment.length === 0 && <tr><td colSpan="5">No equipment yet.</td></tr>}
          {equipment.map((e) => (
            <tr key={e.id}>
              <td>{e.name}</td>
              <td>{e.category}</td>
              <td>{libName(e.libraryId)}</td>
              <td>{e.status}</td>
              <td>
                <button onClick={() => { setAdding(false); setEditing(e); }}>Edit</button>{' '}
                <button onClick={() => remove(e)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}