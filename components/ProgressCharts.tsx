import React from 'react';
import { Meal } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from 'recharts';

interface ProgressChartsProps {
  meals: Meal[];
}

const ProgressCharts: React.FC<ProgressChartsProps> = ({ meals }) => {
  // Fix: The previous logic for sorting dates was incorrect and caused TypeScript errors.
  // It is updated to group meals by a sortable date key (YYYY-MM-DD) to ensure correct
  // chronological order, which also resolves the type inference issue.
  const data = meals.reduce((acc, meal) => {
    const mealDate = new Date(meal.date);
    const dateKey = `${mealDate.getFullYear()}-${String(mealDate.getMonth() + 1).padStart(2, '0')}-${String(mealDate.getDate()).padStart(2, '0')}`;
    const displayDate = mealDate.toLocaleDateString('pt-BR', {day: '2-digit', month: '2-digit'});
    if (!acc[dateKey]) {
      acc[dateKey] = { date: displayDate, calories: 0, protein: 0, carbs: 0, fat: 0 };
    }
    acc[dateKey].calories += meal.totalCalories;
    acc[dateKey].protein += meal.totalProtein;
    acc[dateKey].carbs += meal.totalCarbs;
    acc[dateKey].fat += meal.totalFat;
    return acc;
  }, {} as Record<string, { date: string, calories: number, protein: number, carbs: number, fat: number }>);
  
  const chartData = Object.keys(data)
    .sort()
    .map(key => data[key])
    .slice(-7); // last 7 days

  return (
    <div className="space-y-8">
      <h2 className="text-2xl font-bold">Progresso</h2>
      
      <div className="p-4 bg-white dark:bg-background-darker rounded-xl shadow-md">
        <h3 className="text-lg font-semibold mb-4">Calorias (Últimos 7 dias)</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(128,128,128,0.2)" />
            <XAxis dataKey="date" tick={{ fill: 'var(--color-text-light)' }} />
            <YAxis tick={{ fill: 'var(--color-text-light)' }} />
            <Tooltip
              contentStyle={{
                backgroundColor: 'rgba(31, 41, 55, 0.8)',
                borderColor: '#1FB6A1',
                color: '#F3F4F6'
              }}
              cursor={{fill: 'rgba(232, 247, 245, 0.2)'}}
            />
            <Legend />
            <Bar dataKey="calories" name="Calorias" fill="#1FB6A1" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="p-4 bg-white dark:bg-background-darker rounded-xl shadow-md">
        <h3 className="text-lg font-semibold mb-4">Macronutrientes (Últimos 7 dias)</h3>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(128,128,128,0.2)" />
            <XAxis dataKey="date" tick={{ fill: 'var(--color-text-light)' }} />
            <YAxis yAxisId="left" tick={{ fill: 'var(--color-text-light)' }} />
            <Tooltip 
             contentStyle={{
                backgroundColor: 'rgba(31, 41, 55, 0.8)',
                borderColor: '#1FB6A1',
                color: '#F3F4F6'
              }}
            />
            <Legend />
            <Line yAxisId="left" type="monotone" dataKey="protein" name="Proteínas (g)" stroke="#ef4444" strokeWidth={2} />
            <Line yAxisId="left" type="monotone" dataKey="carbs" name="Carboidratos (g)" stroke="#3b82f6" strokeWidth={2} />
            <Line yAxisId="left" type="monotone" dataKey="fat" name="Gorduras (g)" stroke="#f59e0b" strokeWidth={2} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default ProgressCharts;
