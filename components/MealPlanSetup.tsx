import React, { useState, useEffect } from 'react';
import { UserProfile, MealPlan, DietType } from '../types';
import { generateMealPlan } from '../services/geminiService';
import { SparkIcon } from './icons/SparkIcon';

interface MealPlanSetupProps {
  userProfile: UserProfile;
  onSubmit: (mealPlan: MealPlan, updatedProfile: UserProfile) => void;
}

const MealPlanSetup: React.FC<MealPlanSetupProps> = ({ userProfile, onSubmit }) => {
  const [dietType, setDietType] = useState<DietType>(DietType.ANY);
  const [restrictions, setRestrictions] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [progress, setProgress] = useState(0);

  const inputClass = "w-full p-3 border border-gray-300 rounded-lg bg-white text-gray-900 placeholder-gray-400 dark:bg-background-darker dark:text-white dark:placeholder-gray-500 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-primary";

  useEffect(() => {
    let timer: NodeJS.Timeout | undefined;
    if (isLoading) {
      setProgress(0);
      timer = setInterval(() => {
        setProgress(prev => {
          if (prev >= 95) {
            clearInterval(timer);
            return 95;
          }
          const increment = Math.max(1, Math.floor(Math.random() * 5));
          return Math.min(prev + increment, 95);
        });
      }, 500);
    }
    return () => {
      if (timer) {
        clearInterval(timer);
      }
    };
  }, [isLoading]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    const updatedProfile = { ...userProfile, dietType, restrictions };
    try {
      const plan = await generateMealPlan(updatedProfile);
      onSubmit(plan, updatedProfile);
    } catch (e: any) {
      setError(e.message || 'Falha ao gerar o plano. Tente novamente.');
      setIsLoading(false); // Stop loading only on error
    }
  };

  if (isLoading) {
    return (
       <div className="flex flex-col items-center justify-center min-h-screen text-center p-4 bg-background-light dark:bg-background-dark">
            <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mb-6" role="status" aria-label="carregando"></div>
            
            <h2 className="text-3xl font-bold text-primary">Gerando seu plano...</h2>
            
            <p className="text-gray-500 dark:text-gray-400 mt-3 mb-8 text-base">
                Isso pode levar alguns minutos ⏳
            </p>
            
            <div className="w-full max-w-sm mb-6">
                <p className="text-center text-green-600 dark:text-green-400 font-semibold mb-2">
                    Progresso: {progress}% concluído
                </p>
                <div className="w-full bg-gray-200 rounded-full h-2.5 dark:bg-gray-700">
                    <div 
                        className="bg-primary h-2.5 rounded-full" 
                        style={{ width: `${progress}%`, transition: 'width 0.5s ease' }}>
                    </div>
                </div>
            </div>
            
            <p className="text-text-light dark:text-gray-300 mt-4 animate-pulse">
                Estamos criando o melhor plano alimentar para você 🥗
            </p>
        </div>
    );
  }

  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="w-full max-w-md p-8 space-y-8 bg-white dark:bg-background-darker rounded-xl shadow-lg">
        <form onSubmit={handleSubmit}>
            <div>
                <h2 className="text-2xl font-bold mb-2 text-center text-primary">Seu Plano Alimentar</h2>
                <p className="text-center mb-6 text-text-light dark:text-gray-300">
                    Para finalizar, nos diga suas preferências alimentares.
                </p>
                <div className="mb-4">
                    <label htmlFor="dietType" className="block mb-2 font-medium text-text dark:text-text-dark">Você tem alguma preferência de dieta?</label>
                    <select
                        name="dietType"
                        id="dietType"
                        value={dietType}
                        onChange={(e) => setDietType(e.target.value as DietType)}
                        className={inputClass}
                    >
                        {Object.values(DietType).map(type => <option key={type} value={type}>{type}</option>)}
                    </select>
                </div>
                <div className="mb-4">
                    <label htmlFor="restrictions" className="block mb-2 font-medium text-text dark:text-text-dark">
                        Restrições ou alergias alimentares
                    </label>
                    <input
                        type="text"
                        name="restrictions"
                        id="restrictions"
                        value={restrictions}
                        onChange={(e) => setRestrictions(e.target.value)}
                        className={inputClass}
                        placeholder="Ex: intolerância à lactose, amendoim"
                    />
                </div>
                 {error && <p className="text-red-500 text-center text-sm mb-4">{error}</p>}
            </div>
            <div className="flex justify-end mt-8">
                <button
                    type="submit"
                    className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-primary text-white font-semibold rounded-lg hover:bg-primary-dark disabled:opacity-50"
                    disabled={isLoading}
                >
                    Gerar Plano com IA <SparkIcon className="w-5 h-5" />
                </button>
            </div>
        </form>
      </div>
    </div>
  );
};

export default MealPlanSetup;