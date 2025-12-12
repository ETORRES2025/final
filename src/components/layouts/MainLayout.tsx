import React from 'react';
import { Outlet } from 'react-router-dom';
import Header from '../Header';
import Footer from '../Footer';
import CartDrawer from '../Delivery/CartDrawer';
import DeliveryTracker from '../Delivery/DeliveryTracker';

const MainLayout: React.FC = () => {
  return (
    <>
      <Header />
      <CartDrawer />
      <DeliveryTracker />
      <main className="flex-grow">
        <Outlet />
      </main>
      <Footer />
    </>
  );
};

export default MainLayout;
