import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';

export default function PublicLayout() {
  return (
    <div className="public-layout">
      <Navbar isPublic />
      <div className="content-area page-enter">
        <Outlet />
      </div>
    </div>
  );
}
