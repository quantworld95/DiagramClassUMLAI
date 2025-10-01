import React from 'react';
import { Sidebar } from './Sidebar';

interface LayoutProps {
  children: React.ReactNode;
  hideSidebar?: boolean;
}

export const Layout: React.FC<LayoutProps> = ({ children, hideSidebar = false }) => {
  console.log('🏗️ Layout renderizando:', { hideSidebar });
  return (
    <div style={{
      display: 'flex',
      minHeight: '100vh',
      backgroundColor: '#F9FAFB'
    }}>
      {/* Sidebar fijo (oculto cuando hideSidebar es true) */}
      {!hideSidebar && <Sidebar />}
      
      {/* Área principal de contenido */}
      <main style={{
        flex: 1,
        marginLeft: hideSidebar ? '0' : '16rem', // Sin margen cuando sidebar está oculto
        backgroundColor: 'white',
        minHeight: '100vh',
        transition: 'margin-left 0.3s ease-in-out'
      }}>
        {children}
      </main>
    </div>
  );
};