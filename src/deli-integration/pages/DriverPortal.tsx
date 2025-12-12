import React, { useState } from 'react';
import DriverLogin from './DriverLogin';
import DriverDashboard from '../components/DriverDashboard';

const DriverPortal: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  if (!isAuthenticated) {
    return <DriverLogin onLogin={() => setIsAuthenticated(true)} />;
  }

  return <DriverDashboard />;
};

export default DriverPortal;
