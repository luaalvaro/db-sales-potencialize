import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Database, TrendingUp } from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50 text-slate-800">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-[#D42D7D] p-2 rounded-lg shadow-sm">
              <TrendingUp className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900 leading-none">Potencialize</h1>
              <span className="text-xs text-[#D42D7D] font-bold tracking-wider">RESULTADOS 2025</span>
            </div>
          </div>
          <nav className="flex space-x-1 sm:space-x-4">
            <NavLink 
              to="/" 
              className={({ isActive }) => 
                `flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  isActive 
                    ? 'bg-[#D42D7D]/10 text-[#D42D7D]' 
                    : 'text-gray-600 hover:bg-gray-100'
                }`
              }
            >
              <LayoutDashboard className="w-4 h-4 mr-2" />
              <span className="hidden sm:inline">Dashboard</span>
            </NavLink>
            <NavLink 
              to="/editor" 
              className={({ isActive }) => 
                `flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  isActive 
                    ? 'bg-[#D42D7D]/10 text-[#D42D7D]' 
                    : 'text-gray-600 hover:bg-gray-100'
                }`
              }
            >
              <Database className="w-4 h-4 mr-2" />
              <span className="hidden sm:inline">Dados</span>
            </NavLink>
          </nav>
        </div>
      </header>
      <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>
      <footer className="bg-white border-t border-gray-200 py-6">
        <div className="max-w-7xl mx-auto px-4 text-center text-sm text-gray-500">
          &copy; 2025 Potencialize Resultados. Performance Dashboard.
        </div>
      </footer>
    </div>
  );
};

export default Layout;