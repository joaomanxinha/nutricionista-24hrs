import React from 'react';
import { UserProfile, Meal, HealthData } from '../types';
import { IMC_CLASSIFICATIONS } from '../constants';
import { LockIcon } from './icons/LockIcon';

interface DashboardProps {
  userProfile: UserProfile;
  todayMeals: Meal[];
  totalCaloriesToday: number;
  healthData: HealthData | null;
  activitySource: 'apple' | 'google' | null;
  isPremium: boolean;
  onUpgrade: () => void;
}

const MacroCircle: React.FC<{ label: string, value: number, color: string }> = ({ label, value, color }) => (
    <div className="flex flex-col items-center">
        <div className={`w-16 h-16 rounded-full border-4 ${color} flex items-center justify-center`}>
            <span className="text-lg font-bold text-text dark:text-text-dark">{value}g</span>
        </div>
        <span className="mt-2 text-sm text-text-light dark:text-gray-400">{label}</span>
    </div>
);

const calculateIMC = (weight: number, height: number): number => {
    if (height <= 0) return 0;
    return weight / ((height / 100) * (height / 100));
};

const getIMCClassification = (imc: number) => {
    return IMC_CLASSIFICATIONS.find(c => imc < c.range[1]) || IMC_CLASSIFICATIONS[IMC_CLASSIFICATIONS.length - 1];
};

const Dashboard: React.FC<DashboardProps> = ({ userProfile, todayMeals, totalCaloriesToday, healthData, activitySource, isPremium, onUpgrade }) => {
  const { dailyCalorieTarget, name, weight, height } = userProfile;
  
  const activeCalories = (isPremium && healthData?.activeCalories) ? healthData.activeCalories : 0;
  const adjustedTarget = dailyCalorieTarget + activeCalories;
  const progress = adjustedTarget > 0 ? (totalCaloriesToday / adjustedTarget) * 100 : 0;

  const totalProtein = todayMeals.reduce((sum, meal) => sum + meal.totalProtein, 0);
  const totalCarbs = todayMeals.reduce((sum, meal) => sum + meal.totalCarbs, 0);
  const totalFat = todayMeals.reduce((sum, meal) => sum + meal.totalFat, 0);
  
  const sourceName = activitySource === 'apple' ? 'Apple Saúde' : activitySource === 'google' ? 'Google Fit' : '';
  const imc = calculateIMC(weight, height);
  const imcClassification = getIMCClassification(imc);

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold">Olá, {name}!</h2>
      
      <div className="p-6 bg-white dark:bg-background-darker rounded-xl shadow-md space-y-4">
        <div className="flex justify-between items-baseline">
          <h3 className="text-lg font-semibold">Resumo de Hoje</h3>
          <span className="font-bold text-primary">{new Date().toLocaleDateString('pt-BR')}</span>
        </div>

        <div className="relative h-40 flex items-center justify-center">
            <svg className="w-40 h-40 absolute" viewBox="0 0 36 36">
                <path
                    className="text-gray-200 dark:text-gray-700"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3"
                />
                <path
                    className="text-primary"
                    strokeDasharray={`${progress}, 100`}
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeLinecap="round"
                    transform="rotate(-90 18 18)"
                />
            </svg>
            <div className="text-center">
                <span className="text-3xl font-bold text-primary">{totalCaloriesToday}</span>
                <span className="block text-text-light dark:text-gray-400">/ {adjustedTarget} kcal</span>
            </div>
        </div>

        <div className="flex justify-around pt-4">
            <MacroCircle label="Proteínas" value={Math.round(totalProtein)} color="border-red-400" />
            <MacroCircle label="Carbs" value={Math.round(totalCarbs)} color="border-blue-400" />
            <MacroCircle label="Gorduras" value={Math.round(totalFat)} color="border-yellow-400" />
        </div>
      </div>
      
      <div className="p-4 bg-white dark:bg-background-darker rounded-xl shadow-md">
        <h3 className="text-lg font-semibold mb-2">Seu IMC</h3>
        <div className="text-center">
          <p className="text-4xl font-bold text-primary">{imc.toFixed(1)}</p>
          <p className={`font-semibold ${imcClassification.color}`}>{imcClassification.label}</p>
        </div>
      </div>


      {isPremium && healthData && (
          <div className="p-4 bg-white dark:bg-background-darker rounded-xl shadow-md">
            <h3 className="text-lg font-semibold mb-3">Atividade ({sourceName})</h3>
            <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                    <p className="text-2xl font-bold text-primary">{healthData.steps.toLocaleString('pt-BR')}</p>
                    <p className="text-sm text-text-light dark:text-gray-400">Passos</p>
                </div>
                <div>
                    <p className="text-2xl font-bold text-primary">{healthData.distance.toLocaleString('pt-BR')} <span className="text-base font-normal">km</span></p>
                    <p className="text-sm text-text-light dark:text-gray-400">Distância</p>
                </div>
                <div>
                    <p className="text-2xl font-bold text-primary">{healthData.activeCalories.toLocaleString('pt-BR')}</p>
                    <p className="text-sm text-text-light dark:text-gray-400">Kcal Ativas</p>
                </div>
            </div>
          </div>
      )}
      {!isPremium && (
           <div className="p-4 bg-white dark:bg-background-darker rounded-xl shadow-md text-center">
                <div className="flex justify-center items-center gap-2">
                    <LockIcon />
                    <h3 className="text-lg font-semibold">Sincronização de Atividade PRO</h3>
                </div>
                <p className="text-sm text-text-light dark:text-gray-400 my-2">Conecte com Apple Saúde ou Google Fit para ajustar suas calorias automaticamente com base em suas atividades.</p>
                <button onClick={onUpgrade} className="px-4 py-2 bg-secondary text-white font-semibold rounded-lg hover:opacity-90">
                    Seja PRO
                </button>
           </div>
      )}

      <div>
        <h3 className="text-lg font-semibold mb-3">Refeições de Hoje</h3>
        {todayMeals.length > 0 ? (
          <div className="space-y-4">
            {todayMeals.map(meal => (
              <div key={meal.id} className="p-4 bg-white dark:bg-background-darker rounded-xl shadow-md">
                <div className="flex justify-between items-center">
                  <h4 className="font-bold text-primary">{meal.name}</h4>
                  <span className="font-semibold">{meal.totalCalories} kcal</span>
                </div>
                <ul className="mt-2 text-sm text-text-light dark:text-gray-400">
                  {meal.items.map((item, index) => (
                    <li key={index}>- {item.name} ({item.portion})</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-10 px-4 bg-white dark:bg-background-darker rounded-xl shadow-md">
            <p className="text-text-light dark:text-gray-400">Nenhuma refeição registrada hoje.</p>
            <p>Clique em '+' para adicionar sua primeira refeição!</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;