import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { isAuthenticated, getUserData } from '../../utils/tokenUtils';

export function withAdmin<P extends object>(Component: React.ComponentType<P>) {
  return function AdminOnlyComponent(props: P) {
    const navigate = useNavigate();

    useEffect(() => {
      if (!isAuthenticated()) {
        navigate('/login');
        return;
      }
      const user = getUserData();
      if (!user || user.role !== 'admin') {
        navigate('/');
      }
    }, [navigate]);

    const user = getUserData();
    if (!isAuthenticated() || !user || user.role !== 'admin') {
      return null;
    }

    return <Component {...props} />;
  };
}


