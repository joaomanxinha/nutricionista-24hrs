

import React, { useState, useMemo } from 'react';
import { Meal, UserProfile, HealthData } from '../types';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { IMC_CLASSIFICATIONS } from '../constants';

interface MonthlyReportProps {
  meals: Meal[];
  userProfile: UserProfile;
  healthData: HealthData | null;
}

const calculateIMC = (weight: number, height: number): number => {
    if (height <= 0) return 0;
    return weight / ((height / 100) * (height / 100));
};

const getIMCClassification = (imc: number) => {
    return IMC_CLASSIFICATIONS.find(c => imc < c.range[1]) || IMC_CLASSIFICATIONS[IMC_CLASSIFICATIONS.length - 1];
};


const MonthlyReport: React.FC<MonthlyReportProps> = ({ meals, userProfile }) => {
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().substring(0, 7)); // YYYY-MM

  const handleMonthChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSelectedMonth(e.target.value);
  };

  const reportData = useMemo(() => {
    const [year, month] = selectedMonth.split('-').map(Number);
    const daysInMonth = new Date(year, month, 0).getDate();
    const dailyData: { [key: string]: { consumed: number } } = {};

    meals.forEach(meal => {
        const mealDate = new Date(meal.date);
        if (mealDate.getFullYear() === year && mealDate.getMonth() + 1 === month) {
            const day = mealDate.getDate();
            if (!dailyData[day]) {
                dailyData[day] = { consumed: 0 };
            }
            dailyData[day].consumed += meal.totalCalories;
        }
    });

    const chartData = Array.from({ length: daysInMonth }, (_, i) => {
        const day = i + 1;
        return {
            date: `${String(day).padStart(2, '0')}/${String(month).padStart(2, '0')}`,
            'Calorias Consumidas': dailyData[day]?.consumed || 0,
            'Meta de Calorias': userProfile.dailyCalorieTarget,
        };
    });

    return chartData;
  }, [selectedMonth, meals, userProfile.dailyCalorieTarget]);

  const summary = useMemo(() => {
    const consumedEntries = reportData.filter(d => d['Calorias Consumidas'] > 0);
    if (consumedEntries.length === 0) {
        return {
            avgConsumed: 0,
            avgGoal: userProfile.dailyCalorieTarget,
            avgDifference: 0,
            imc: calculateIMC(userProfile.weight, userProfile.height),
            // FIX: Add feedback property for consistency to resolve TypeScript error.
            status: { color: 'gray', text: 'Sem dados', message: 'Nenhuma refeição registrada este mês.', feedback: 'Registre suas refeições para receber um feedback personalizado.' }
        };
    }

    const totalConsumed = consumedEntries.reduce((sum, day) => sum + day['Calorias Consumidas'], 0);
    const avgConsumed = Math.round(totalConsumed / consumedEntries.length);
    const avgGoal = userProfile.dailyCalorieTarget;
    const avgDifference = avgConsumed - avgGoal;

    const percentageDiff = (avgDifference / avgGoal) * 100;
    let status: { color: string; text: string; message: string; feedback: string };

    if (percentageDiff >= -10 && percentageDiff <= 10) {
        status = { color: 'green', text: 'Dentro da meta', message: '🟢 Excelente! Você manteve-se dentro da sua meta calórica média.', feedback: `Você manteve uma média de ${avgConsumed} kcal/dia, o que está perfeitamente alinhado com sua meta. Continue assim!`};
    } else if ((percentageDiff > 10 && percentageDiff <= 20) || (percentageDiff < -10 && percentageDiff >= -20)) {
        status = { color: 'yellow', text: 'Próximo do limite', message: '🟡 Atenção! Você está um pouco fora da sua meta.', feedback: `Sua média de ${avgConsumed} kcal/dia está um pouco ${avgDifference > 0 ? 'acima' : 'abaixo'} da sua meta. Fique atento às porções para atingir seu objetivo.` };
    } else {
        status = { color: 'red', text: 'Fora da meta', message: '🔴 Cuidado! Seu consumo está muito fora do objetivo.', feedback: `Sua média de ${avgConsumed} kcal/dia está significativamente ${avgDifference > 0 ? 'acima' : 'abaixo'} da sua meta. Recomendamos revisar suas refeições para se alinhar ao seu objetivo.` };
    }
    
    if (userProfile.goal === 'Perder Peso' && avgDifference > 0) {
        status.feedback = `Você ultrapassou sua meta em ${avgDifference} kcal/dia, em média. Reduza pequenas porções para melhorar os resultados de emagrecimento.`
    } else if (userProfile.goal === 'Perder Peso' && avgDifference < 0) {
        status.feedback = `Você manteve uma média de ${avgConsumed} kcal/dia, ficando ${Math.abs(avgDifference)} kcal abaixo da sua meta — excelente para emagrecimento!`
    } else if (userProfile.goal === 'Ganhar Peso' && avgDifference < 0) {
         status.feedback = `Sua média de ${avgConsumed} kcal/dia está ${Math.abs(avgDifference)} kcal abaixo da sua meta. Tente adicionar lanches nutritivos para atingir seu objetivo de ganho de peso.`
    }


    return {
        avgConsumed,
        avgGoal,
        avgDifference,
        imc: calculateIMC(userProfile.weight, userProfile.height),
        status
    };
  }, [reportData, userProfile]);

  const imcClassification = getIMCClassification(summary.imc);
  
  const handleExport = () => {
    window.print();
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Relatório Mensal de Calorias</h2>

      <div className="p-4 bg-white dark:bg-background-darker rounded-xl shadow-md no-print">
        <label htmlFor="month-filter" className="block font-medium mb-2 text-text dark:text-text-dark">Exibir mês:</label>
        <input
          type="month"
          id="month-filter"
          value={selectedMonth}
          onChange={handleMonthChange}
          className="w-full p-2 border border-gray-300 rounded-lg bg-white text-gray-900 dark:bg-background-darker dark:text-white dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-primary"
        />
      </div>

      <div className="p-4 bg-white dark:bg-background-darker rounded-xl shadow-md">
        <h3 className="text-lg font-semibold mb-4">Gráfico Mensal</h3>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={reportData}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(128,128,128,0.2)" />
            <XAxis dataKey="date" tick={{ fill: 'var(--color-text-light)', fontSize: 12 }} />
            <YAxis tick={{ fill: 'var(--color-text-light)', fontSize: 12 }} />
            <Tooltip
              contentStyle={{
                backgroundColor: 'rgba(31, 41, 55, 0.9)',
                borderColor: '#1FB6A1',
                color: '#F3F4F6'
              }}
            />
            <Legend />
            <Line type="monotone" dataKey="Calorias Consumidas" stroke="#4A90E2" strokeWidth={2} dot={false} />
            <Line type="monotone" dataKey="Meta de Calorias" stroke="#1FB6A1" strokeWidth={2} strokeDasharray="5 5" dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
      
      <div className="p-4 bg-white dark:bg-background-darker rounded-xl shadow-md">
        <h3 className="text-lg font-semibold mb-3">Progresso do Mês</h3>
         <div className={`p-4 rounded-lg bg-${summary.status.color}-100 dark:bg-opacity-20 text-center`}>
            <p className={`text-xl font-bold text-${summary.status.color}-700 dark:text-${summary.status.color}-300`}>{summary.status.message}</p>
         </div>
      </div>


      <div className="p-4 bg-white dark:bg-background-darker rounded-xl shadow-md">
        <h3 className="text-lg font-semibold mb-3">Resumo de Médias</h3>
        <div className="space-y-2 text-text dark:text-text-dark">
            <div className="flex justify-between"><span>Média de calorias consumidas/dia:</span> <span className="font-bold">{summary.avgConsumed} kcal</span></div>
            <div className="flex justify-between"><span>Meta calórica média/dia:</span> <span className="font-bold">{summary.avgGoal} kcal</span></div>
            <div className="flex justify-between">
                <span>Diferença média:</span>
                <span className={`font-bold ${summary.avgDifference > 0 ? 'text-red-500' : 'text-green-500'}`}>
                    {summary.avgDifference > 0 ? '+' : ''}{summary.avgDifference} kcal ({summary.avgDifference > 0 ? 'superávit' : 'déficit'})
                </span>
            </div>
             <div className="flex justify-between border-t border-gray-200 dark:border-gray-700 pt-2 mt-2">
                <span>IMC Atual:</span>
                <span className={`font-bold ${imcClassification.color}`}>
                    {summary.imc.toFixed(1)} ({imcClassification.label})
                </span>
            </div>
        </div>
      </div>
      
      <div className="p-4 bg-primary-light dark:bg-background-darker rounded-xl shadow-md">
        <h3 className="text-lg font-semibold mb-2 text-primary">Feedback da Nutri IA</h3>
        <p className="text-text dark:text-text-dark">{summary.status.feedback}</p>
      </div>

      <div className="no-print">
        <button 
          onClick={handleExport}
          className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-secondary text-white font-semibold rounded-lg hover:opacity-90 transition-opacity"
        >
          📄 Exportar Relatório em PDF
        </button>
      </div>

    </div>
  );
};

export default MonthlyReport;
