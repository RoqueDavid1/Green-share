import { Routes, Route } from 'react-router-dom';
import NavigationBar from '../SharedComponents/NavigationBar.jsx';
import Footer from '../SharedComponents/Footer.jsx';
import EquipmentSearch from './EquipmentSearch.jsx';
import EquipmentDetails from './EquipmentDetails.jsx';

export default function WorkerDashboard() {
  return (
    <>
      <NavigationBar />
      <main style={{ padding: '1.25rem', maxWidth: 960, margin: '0 auto' }}>
        <Routes>
          <Route index element={<EquipmentSearch />} />
          <Route path="equipment/:id" element={<EquipmentDetails />} />
        </Routes>
      </main>
      <Footer />
    </>
  );
}