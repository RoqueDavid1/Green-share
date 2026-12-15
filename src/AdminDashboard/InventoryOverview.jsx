export default function InventoryOverview({ equipment, libraries, reservations }) {
  const available = equipment.filter((e) => Number(e.available ?? 0) > 0).length;
  const active = reservations.filter(
  (r) => ['active', 'pending'].includes(String(r.status ?? '').toLowerCase())
).length;
  const cards = [
    ['Total equipment', equipment.length],
    ['Available', available],
    ['Libraries', libraries.length],
    ['Active reservations', active],
  ];

  return (
    <section>
      <h2>Inventory Overview</h2>
      <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
        {cards.map(([label, value]) => (
          <div key={label} style={{ border: '1px solid #ccc', borderRadius: 8, padding: '1rem', minWidth: 150 }}>
            <div style={{ fontSize: '2rem' }}>{value}</div>
            <div>{label}</div>
          </div>
        ))}
      </div>
    </section>
  );
}