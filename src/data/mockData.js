export const libraries = [
  { id: 1, name: 'Central Community Library', address: '12 High Street', lat: 50.9097, lng: -1.4044 },
  { id: 2, name: 'Northside Tool Library', address: '4 Park Road', lat: 50.9205, lng: -1.4012 },
  { id: 3, name: 'Riverside Hub', address: '27 Quay Lane', lat: 50.8978, lng: -1.3951 },
];

export const equipment = [
  { id: 1, name: 'Cordless Drill', category: 'Power Tools', libraryId: 1, quantity: 3, available: 2, condition: 'Good', description: '18V cordless drill with two batteries and a charger.' },
  { id: 2, name: 'Lawn Mower', category: 'Garden', libraryId: 2, quantity: 2, available: 0, condition: 'Fair', description: 'Electric lawn mower with a 35 cm cutting width.' },
  { id: 3, name: 'Pressure Washer', category: 'Cleaning', libraryId: 3, quantity: 1, available: 1, condition: 'Excellent', description: 'Compact pressure washer, suitable for patios and cars.' },
  { id: 4, name: 'Step Ladder', category: 'Hand Tools', libraryId: 1, quantity: 4, available: 3, condition: 'Good', description: 'Aluminium 6-step ladder, supports up to 150 kg.' },
  { id: 5, name: 'Hedge Trimmer', category: 'Garden', libraryId: 2, quantity: 2, available: 1, condition: 'Good', description: 'Electric hedge trimmer with a 50 cm blade.' },
];

export const categories = [...new Set(equipment.map((e) => e.category))];