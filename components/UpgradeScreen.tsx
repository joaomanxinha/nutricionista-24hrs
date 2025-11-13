
import React, { useState, useEffect } from 'react';
import { TimerIcon } from './icons/TimerIcon';
import { LockIcon } from './icons/LockIcon';

interface UpgradeScreenProps {
  onUpgrade: (isPro: boolean) => void;
}

const UpgradeScreen: React.FC<UpgradeScreenProps> = ({ onUpgrade }) => {
  const [timeLeft, setTimeLeft] = useState('');
  const [promotionEnded, setPromotionEnded] = useState(false);

  useEffect(() => {
    let promotionEndTime = localStorage.getItem('promotionEndTime');
    if (!promotionEndTime) {
      promotionEndTime = (Date.now() + 24 * 60 * 60 * 1000).toString();
      localStorage.setItem('promotionEndTime', promotionEndTime);
    }

    const intervalId = setInterval(() => {
      const endTime = parseInt(promotionEndTime!, 10);
      const now = Date.now();
      const distance = endTime - now;

      if (distance < 0) {
        clearInterval(intervalId);
        setPromotionEnded(true);
        setTimeLeft('Promoção encerrada');
        return;
      }

      const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((distance % (1000 * 60)) / 1000);

      setTimeLeft(`${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`);
    }, 1000);

    return () => clearInterval(intervalId);
  }, []);
  
  // Simulate payment
  const handlePayment = () => {
    // In a real app, this would involve a payment gateway.
    // For this simulation, we'll just upgrade the user.
    alert('Pagamento simulado com sucesso!');
    onUpgrade(true);
  }

  return (
    <div className="space-y-6 text-center">
      {!promotionEnded && (
        <div className="p-3 bg-gradient-to-r from-secondary to-primary text-white rounded-xl shadow-lg">
          <p className="font-bold text-lg">🎉 Oferta de Lançamento: 20% OFF!</p>
          <div className="flex items-center justify-center gap-2 mt-1">
            <TimerIcon className="w-5 h-5" />
            <p>Promoção termina em: <span className="font-mono">{timeLeft}</span></p>
          </div>
        </div>
      )}

      <div className="flex justify-center items-center gap-2">
        <h2 className="text-2xl font-bold">Acesso exclusivo para o plano PRO</h2>
        <LockIcon className="w-6 h-6 text-yellow-500" />
      </div>

      <div className="p-6 bg-white dark:bg-background-darker rounded-xl shadow-md space-y-4">
        <p className="text-3xl">💪</p>
        <h3 className="text-xl font-semibold text-primary">Transforme seus resultados com o Nutricionista 24hrs PRO</h3>
        <p className="text-text-light dark:text-gray-300">
            Tenha acesso ao seu plano alimentar personalizado, integração com Google Fit e Apple Health, e acompanhamento inteligente da sua evolução.
        </p>
      </div>

      <div className="space-y-4">
        <div className="p-4 border-2 border-primary rounded-lg shadow-lg bg-primary-light dark:bg-background-darker/50">
          <p className="font-bold text-lg">🗓 12 Meses</p>
          <p className="text-2xl font-bold text-primary">R$297,00</p>
          <span className="text-sm bg-yellow-400 text-yellow-900 font-bold px-2 py-1 rounded-full">MELHOR VALOR</span>
        </div>
        <div className="p-4 border border-gray-300 dark:border-gray-600 rounded-lg">
          <p className="font-semibold text-lg">🗓 3 Meses</p>
          <p className="text-xl font-bold">R$97,00</p>
        </div>
        <div className="p-4 border border-gray-300 dark:border-gray-600 rounded-lg">
          <p className="font-semibold text-lg">🗓 1 Mês</p>
          <p className="text-xl font-bold">R$47,00</p>
        </div>
      </div>
      
      <div className="space-y-3 pt-4">
         <button 
            onClick={handlePayment}
            className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-secondary text-white font-semibold rounded-lg hover:opacity-90 transition-opacity text-lg"
          >
            💳 Pagar com Cartão
        </button>
         <button 
            onClick={handlePayment}
            className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-primary text-white font-semibold rounded-lg hover:bg-primary-dark transition-colors text-lg"
         >
            ⚡ Pagar com Pix
        </button>
      </div>
    </div>
  );
};

export default UpgradeScreen;
