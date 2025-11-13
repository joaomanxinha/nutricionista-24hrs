import { Meal } from './types';

export const BMR_FACTORS = {
  male: (weight: number, height: number, age: number) => 10 * weight + 6.25 * height - 5 * age + 5,
  female: (weight: number, height: number, age: number) => 10 * weight + 6.25 * height - 5 * age - 161
};

export const ACTIVITY_MULTIPLIERS = {
  'Sedentário': 1.2,
  'Levemente Ativo': 1.375,
  'Moderadamente Ativo': 1.55,
  'Muito Ativo': 1.725,
  'Extremamente Ativo': 1.9
};

export const GOAL_ADJUSTMENTS = {
  'Perder Peso': -500,
  'Manter Peso': 0,
  'Ganhar Peso': 500
};

export const IMC_CLASSIFICATIONS = [
    { range: [0, 18.5], label: 'Abaixo do peso', color: 'text-blue-500' },
    { range: [18.5, 24.9], label: 'Peso normal', color: 'text-green-500' },
    { range: [25, 29.9], label: 'Sobrepeso', color: 'text-yellow-500' },
    { range: [30, 34.9], label: 'Obesidade Grau I', color: 'text-orange-500' },
    { range: [35, 39.9], label: 'Obesidade Grau II', color: 'text-red-500' },
    { range: [40, Infinity], label: 'Obesidade Grau III', color: 'text-red-700' },
];

// Mock data has been removed to allow users to start with a fresh app.
export const MOCK_MEALS: Meal[] = [];
