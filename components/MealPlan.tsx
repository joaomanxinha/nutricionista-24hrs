import React, { useState } from 'react';
import { MealPlan, UserProfile } from '../types';
import { generateMealPlan } from '../services/geminiService';
import { ArrowPathIcon } from './icons/ArrowPathIcon';
import { SparkIcon } from './icons/SparkIcon';

interface MealPlanProps {
  mealPlan: MealPlan;
  userProfile: UserProfile;
  onRegenerate: (newPlan: MealPlan) => void;
}

const MealPlanComponent: React.FC<MealPlanProps> = ({ mealPlan, userProfile, onRegenerate }) => {
  const [activeDay, setActiveDay] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleRegenerate = async () => {
    setIsLoading(true);
    setError('');
    try {
      const newPlan = await generateMealPlan(userProfile);
      onRegenerate(newPlan);
    } catch (e: any) {
      setError(e.message || 'Falha ao gerar novo plano.');
    } finally {
      setIsLoading(false);
    }
  };

  const currentDayPlan = mealPlan.dailyPlans[activeDay];

  if (isLoading) {
    return (
       <div className="flex flex-col items-center justify-center h-[calc(100vh-10rem)] text-center p-4">
            <SparkIcon className="w-12 h-12 text-primary animate-pulse" />
            <h2 className="text-2xl font-bold mt-4 text-primary">Recriando seu plano...</h2>
            <p className="text-text-light dark:text-gray-300 mt-2 mb-6">Aguarde, nossa IA está ajustando seu plano alimentar.</p>
            <div className="w-full max-w-sm bg-gray-200 dark:bg-gray-700 rounded-full h-2.5">
              <div className="bg-primary h-2.5 rounded-full progress-bar-inner"></div>
            </div>
        </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Meu Plano Alimentar</h2>
        <button 
            onClick={handleRegenerate} 
            disabled={isLoading}
            className="flex items-center gap-2 px-3 py-2 text-sm text-primary font-semibold rounded-lg border border-primary hover:bg-primary-light dark:hover:bg-background-darker/80 disabled:opacity-50"
        >
            <ArrowPathIcon className={`w-5 h-5 ${isLoading ? 'animate-spin' : ''}`} />
            Refazer Plano
        </button>
      </div>

       {error && <p className="text-red-500 text-center">{error}</p>}
      
      {/* Day Tabs */}
      <div className="overflow-x-auto">
        <div className="flex border-b border-gray-200 dark:border-gray-700">
          {mealPlan.dailyPlans.map((plan, index) => (
            <button
              key={index}
              onClick={() => setActiveDay(index)}
              className={`px-4 py-2 text-sm font-semibold whitespace-nowrap transition-colors ${activeDay === index ? 'border-b-2 border-primary text-primary' : 'text-text-light dark:text-gray-400 hover:text-text dark:hover:text-white'}`}
            >
              {plan.dayOfWeek.substring(0, 3)}
            </button>
          ))}
        </div>
      </div>
      
      {/* Meals for selected day */}
      {currentDayPlan && (
        <div className="space-y-4">
            <div className="flex justify-between items-baseline p-2 rounded-lg bg-primary-light dark:bg-background-darker">
                <h3 className="text-lg font-bold text-primary">{currentDayPlan.dayOfWeek}</h3>
                <span className="font-semibold text-text-light dark:text-gray-300">Meta: ~{currentDayPlan.dailyCalorieTarget} kcal</span>
            </div>
            
          {currentDayPlan.meals.map((meal, mealIndex) => (
            <div key={mealIndex} className="p-4 bg-white dark:bg-background-darker rounded-xl shadow-md">
              <div className="flex justify-between items-center">
                <h4 className="font-bold text-primary">{meal.name}</h4>
                <span className="font-semibold">{meal.totalCalories} kcal</span>
              </div>
              <ul className="mt-2 space-y-1 text-sm text-text-light dark:text-gray-400">
                {meal.items.map((item, itemIndex) => (
                  <li key={itemIndex}>
                    - {item.name} <span className="text-gray-400 dark:text-gray-500">({item.portion})</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MealPlanComponent;