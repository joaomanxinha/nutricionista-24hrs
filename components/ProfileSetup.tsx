import React, { useState, useMemo } from 'react';
import { UserProfile, ActivityLevel, Goal } from '../types';
import { BMR_FACTORS, ACTIVITY_MULTIPLIERS, GOAL_ADJUSTMENTS } from '../constants';

interface ProfileSetupProps {
  onSubmit: (profile: UserProfile) => void;
}

const ProfileSetup: React.FC<ProfileSetupProps> = ({ onSubmit }) => {
  const [step, setStep] = useState(1);
  const [profileData, setProfileData] = useState({
    name: '',
    age: 30,
    gender: 'male' as 'male' | 'female',
    height: 175,
    weight: 70,
    activityLevel: ActivityLevel.LIGHT,
    goal: Goal.MAINTAIN,
  });

  const inputClass = "w-full p-3 border border-gray-300 rounded-lg bg-white text-gray-900 placeholder-gray-400 dark:bg-background-darker dark:text-white dark:placeholder-gray-500 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-primary";

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setProfileData(prev => ({ ...prev, [name]: name === 'age' || name === 'height' || name === 'weight' ? Number(value) : value }));
  };

  const calculateCalorieTarget = useMemo(() => {
    const { weight, height, age, gender, activityLevel, goal } = profileData;
    if (weight > 0 && height > 0 && age > 0) {
      const bmr = BMR_FACTORS[gender](weight, height, age);
      const tdee = bmr * ACTIVITY_MULTIPLIERS[activityLevel];
      const target = tdee + GOAL_ADJUSTMENTS[goal];
      return Math.round(target);
    }
    return 0;
  }, [profileData]);

  const nextStep = () => setStep(s => s + 1);
  const prevStep = () => setStep(s => s - 1);
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({ ...profileData, dailyCalorieTarget: calculateCalorieTarget });
  };

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <div>
            <h2 className="text-2xl font-bold mb-2 text-center text-primary">Bem-vindo(a) ao Nutricionista 24hrs!</h2>
            <p className="text-center mb-6 text-text-light dark:text-gray-300">Vamos começar com algumas informações básicas.</p>
            <div className="mb-4">
              <label htmlFor="name" className="block mb-2 font-medium text-text dark:text-text-dark">Qual é o seu nome?</label>
              <input type="text" name="name" id="name" value={profileData.name} onChange={handleChange} className={inputClass} placeholder="Seu nome" />
            </div>
            <div className="mb-4">
              <label htmlFor="age" className="block mb-2 font-medium text-text dark:text-text-dark">Sua idade</label>
              <input type="number" name="age" id="age" value={profileData.age} onChange={handleChange} className={inputClass} />
            </div>
            <div className="mb-4">
              <label htmlFor="gender" className="block mb-2 font-medium text-text dark:text-text-dark">Seu gênero</label>
              <select name="gender" id="gender" value={profileData.gender} onChange={handleChange} className={inputClass}>
                <option value="male">Masculino</option>
                <option value="female">Feminino</option>
              </select>
            </div>
          </div>
        );
      case 2:
        return (
          <div>
            <h2 className="text-2xl font-bold mb-6 text-center text-primary">Medidas Corporais</h2>
            <div className="mb-4">
              <label htmlFor="height" className="block mb-2 font-medium text-text dark:text-text-dark">Altura (cm)</label>
              <input type="number" name="height" id="height" value={profileData.height} onChange={handleChange} className={inputClass} />
            </div>
            <div className="mb-4">
              <label htmlFor="weight" className="block mb-2 font-medium text-text dark:text-text-dark">Peso (kg)</label>
              <input type="number" name="weight" id="weight" value={profileData.weight} onChange={handleChange} className={inputClass} />
            </div>
          </div>
        );
      case 3:
        return (
          <div>
            <h2 className="text-2xl font-bold mb-6 text-center text-primary">Estilo de Vida e Objetivos</h2>
            <div className="mb-4">
              <label htmlFor="activityLevel" className="block mb-2 font-medium text-text dark:text-text-dark">Nível de Atividade Física</label>
              <select name="activityLevel" id="activityLevel" value={profileData.activityLevel} onChange={handleChange} className={inputClass}>
                {Object.values(ActivityLevel).map(level => <option key={level} value={level}>{level}</option>)}
              </select>
            </div>
            <div className="mb-4">
              <label htmlFor="goal" className="block mb-2 font-medium text-text dark:text-text-dark">Seu Objetivo</label>
              <select name="goal" id="goal" value={profileData.goal} onChange={handleChange} className={inputClass}>
                {Object.values(Goal).map(goal => <option key={goal} value={goal}>{goal}</option>)}
              </select>
            </div>
            <div className="mt-6 p-4 rounded-lg bg-primary-light dark:bg-background-darker text-center">
              <p className="font-medium text-text dark:text-text-dark">Sua meta diária de calorias é:</p>
              <p className="text-3xl font-bold text-primary">{calculateCalorieTarget} kcal</p>
            </div>
          </div>
        );
      default: return null;
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="w-full max-w-md p-8 space-y-8 bg-white dark:bg-background-darker rounded-xl shadow-lg">
        <form onSubmit={handleSubmit}>
          {renderStep()}
          <div className="flex justify-between mt-8">
            {step > 1 && <button type="button" onClick={prevStep} className="px-6 py-2 text-primary font-semibold rounded-lg border border-primary hover:bg-primary-light dark:hover:bg-gray-700">Voltar</button>}
            {step < 3 && <button type="button" onClick={nextStep} className="px-6 py-2 bg-primary text-white font-semibold rounded-lg hover:bg-primary-dark ml-auto">Próximo</button>}
            {step === 3 && <button type="submit" className="px-6 py-2 bg-primary text-white font-semibold rounded-lg hover:bg-primary-dark ml-auto">Concluir</button>}
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProfileSetup;