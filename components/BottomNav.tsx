
import React from 'react';
import { NavigationTab } from '../types';
import { HomeIcon } from './icons/HomeIcon';
import { PlusIcon } from './icons/PlusIcon';
import { ChatIcon } from './icons/ChatIcon';
import { ChartIcon } from './icons/ChartIcon';
import { MealPlanIcon } from './icons/MealPlanIcon';

interface BottomNavProps {
  activeTab: NavigationTab;
  onTabChange: (tab: NavigationTab) => void;
}

const NavItem: React.FC<{ label: string; icon: React.ReactNode; isActive: boolean; onClick: () => void; }> = ({ label, icon, isActive, onClick }) => (
  <button onClick={onClick} className={`flex flex-col items-center justify-center w-1/5 transition-colors ${isActive ? 'text-primary' : 'text-gray-400 hover:text-primary'}`}>
    {icon}
    <span className="text-xs mt-1 font-medium">{label}</span>
  </button>
);

const BottomNav: React.FC<BottomNavProps> = ({ activeTab, onTabChange }) => {
  const navItems = [
    { id: 'dashboard', label: 'Início', icon: <HomeIcon /> },
    { id: 'mealPlan', label: 'Meu Plano', icon: <MealPlanIcon /> },
    { id: 'add', label: 'Adicionar', icon: <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center text-white -mt-8 shadow-lg border-4 border-background-light dark:border-background-dark"><PlusIcon /></div> },
    { id: 'progress', label: 'Relatórios', icon: <ChartIcon /> },
    { id: 'chat', label: 'Nutri IA', icon: <ChatIcon /> },
  ] as const;

  return (
    <div className="fixed bottom-0 left-0 right-0 h-20 bg-white dark:bg-background-darker border-t border-gray-200 dark:border-gray-700 no-print">
      <div className="flex justify-around items-center h-full max-w-lg mx-auto">
        {navItems.map(item =>
          item.id === 'add' ? (
             <div key={item.id} className="w-1/5 flex justify-center">
                <button onClick={() => onTabChange(item.id)} aria-label="Adicionar refeição">{item.icon}</button>
             </div>
          ) : (
            <NavItem
              key={item.id}
              label={item.label}
              icon={item.icon}
              isActive={activeTab === item.id}
              onClick={() => onTabChange(item.id)}
            />
          )
        )}
      </div>
    </div>
  );
};

export default BottomNav;