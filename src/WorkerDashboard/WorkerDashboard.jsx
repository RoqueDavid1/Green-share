import { Outlet } from 'react-router-dom';
import NavigationBar from '../SharedComponents/NavigationBar.jsx';
import Footer from '../SharedComponents/Footer.jsx';

export default function WorkerDashboard() {
  return (
    <>
      <NavigationBar />
      <main style={{ padding: '1.25rem', maxWidth: 960, margin: '0 auto' }}>
        <Outlet />
      </main>
      <Footer />
    </>
  );
}