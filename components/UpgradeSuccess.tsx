
import React, { useEffect } from 'react';

interface UpgradeSuccessProps {
  onDone: () => void;
}

const UpgradeSuccess: React.FC<UpgradeSuccessProps> = ({ onDone }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onDone();
    }, 3000); // Automatically continue after 3 seconds

    return () => clearTimeout(timer);
  }, [onDone]);

  return (
    <div className="flex flex-col items-center justify-center text-center h-[calc(100vh-10rem)] p-4">
      <div className="text-6xl mb-4">✅</div>
      <h2 className="text-2xl font-bold text-primary mb-2">Parabéns!</h2>
      <p className="text-lg text-text dark:text-text-dark">
        Você agora faz parte do Nutricionista 24hrs PRO e pode acessar seu plano alimentar personalizado.
      </p>
      <button 
        onClick={onDone}
        className="mt-6 px-6 py-2 bg-primary text-white font-semibold rounded-lg hover:bg-primary-dark"
      >
        Acessar meu plano
      </button>
    </div>
  );
};

export default UpgradeSuccess;
