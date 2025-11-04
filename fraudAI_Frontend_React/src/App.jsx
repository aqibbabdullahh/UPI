import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import Homepage from './components/logic/homepage';
import Dashboard from './components/logic/Dashboard';
import PredictForm from '../PredictForm'
import Recent from './components/logic/Recent'
import Beneficiaries from './components/logic/Beneficiaries'
const RouteTitleUpdater = () => {
  const location = useLocation();

  useEffect(() => {
    const routeToTitle = {
      '/': 'VigilantPay - Home',
      '/dashboard': 'VigilantPay - Dashboard',
      '/send-money': 'VigilantPay - Send Money',
      '/transactions': 'VigilantPay - Transactions',
      '/statements': 'VigilantPay - Statements',
      '/beneficiaries': 'VigilantPay - Beneficiaries',
      '/settings': 'VigilantPay - Settings',
      '/help-support': 'VigilantPay - Help & Support',
    };

    const title = routeToTitle[location.pathname] || 'VigilantPay';
    document.title = title;
  }, [location]);

  return null; // This component does not render anything
};

const App = () => {
  return (
    <Router>
      <RouteTitleUpdater />
      <Routes>
        <Route path="/" element={<Homepage />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/send-money" element={<Homepage />} />
        <Route path="/transactions" element={<Recent />} />
        <Route path="/statements" element={<Recent />} />
        <Route path="/beneficiaries" element={<Homepage />} />
        <Route path="/settings" element={<PredictForm />} />
        <Route path="/help-support" element={<Homepage />} />
      </Routes>
    </Router>
    
  );
};

export default App;
