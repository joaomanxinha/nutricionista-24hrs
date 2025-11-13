export enum ActivityLevel {
  SEDENTARY = 'Sedentário',
  LIGHT = 'Levemente Ativo',
  MODERATE = 'Moderadamente Ativo',
  VERY = 'Muito Ativo',
  EXTRA = 'Extremamente Ativo'
}

export enum Goal {
  LOSE = 'Perder Peso',
  MAINTAIN = 'Manter Peso',
  GAIN = 'Ganhar Peso'
}

export enum DietType {
    ANY = 'Sem preferência',
    BALANCED = 'Equilibrada',
    LOW_CARB = 'Low-Carb',
    VEGETARIAN = 'Vegetariana',
    VEGAN = 'Vegana',
}


export interface UserProfile {
  name: string;
  age: number;
  gender: 'male' | 'female';
  height: number; // in cm
  weight: number; // in kg
  activityLevel: ActivityLevel;
  goal: Goal;
  dailyCalorieTarget: number;
  // New fields for meal plan
  dietType?: DietType;
  restrictions?: string;
}

export interface FoodItem {
  name: string;
  portion: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export interface Meal {
  id: number;
  name: string;
  items: FoodItem[];
  date: string; // ISO string
  totalCalories: number;
  totalProtein: number;
  totalCarbs: number;
  totalFat: number;
}

export interface PlanMeal {
    name: string;
    totalCalories: number;
    items: FoodItem[];
}

export interface DailyPlan {
    dayOfWeek: string;
    dailyCalorieTarget: number;
    meals: PlanMeal[];
}

export interface MealPlan {
    dailyPlans: DailyPlan[];
}

export type NavigationTab = 'dashboard' | 'mealPlan' | 'add' | 'progress' | 'chat' | 'settings';

export interface ChatMessage {
  id: number;
  sender: 'user' | 'ai';
  text: string;
}

export interface HealthData {
  steps: number;
  distance: number; // in km
  activeCalories: number;
}