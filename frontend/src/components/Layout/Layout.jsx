import { Outlet } from 'react-router-dom';
import Navbar from '../Navbar/Navbar';
import AIAgentWidget from '../AIAgentWidget/AIAgentWidget';
import './Layout.css';

function Layout() {
  return (
    <div className="app-layout">
      <Navbar />
      <main className="main-content">
        <Outlet />
      </main>
      <AIAgentWidget />
    </div>
  );
}

export default Layout;
