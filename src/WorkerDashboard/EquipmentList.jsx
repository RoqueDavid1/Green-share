import EquipmentCard from './EquipmentCard.jsx';

export default function EquipmentList({ items, libraries, publicMode = false }) {
  if (items.length === 0) {
    return <p>No equipment matches your search.</p>;
  }

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
        gap: '1rem',
      }}
    >
      {items.map((item) => (
        <EquipmentCard
  key={item.id}
  item={item}
  libraries={libraries}
  publicMode={publicMode}
/>
      ))}
    </div>
  );
}