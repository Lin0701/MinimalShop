import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';

const AdminRoute: React.FC = () => {
  const { currentUser } = useAuthStore();

  const isAdmin = currentUser?.roles?.some(r => r.name === 'admin');

  if (!currentUser || !isAdmin) {
    return <Navigate to="/admin/login" replace />;
  }

  return <Outlet />;
};

export default AdminRoute;
