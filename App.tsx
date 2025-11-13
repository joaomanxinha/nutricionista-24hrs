
import React, { useState, useEffect, useCallback } from 'react';
import { UserProfile, Meal, NavigationTab, HealthData, MealPlan } from './types';
import ProfileSetup from './components/ProfileSetup';
import MealPlanSetup from './components/MealPlanSetup';
import Dashboard from './components/Dashboard';
import AddMealForm from './components/AddMealForm';
import AIChat from './components/AIChat';
import MonthlyReport from './components/MonthlyReport';
import BottomNav from './components/BottomNav';
import { MOCK_MEALS } from './constants';
import { SettingsIcon } from './components/icons/SettingsIcon';
import Settings from './components/Settings';
import MealPlanComponent from './components/MealPlan';
import UpgradeScreen from './components/UpgradeScreen';
import UpgradeSuccess from './components/UpgradeSuccess';
import { healthService } from './services/healthService';
import { Logo } from './components/icons/Logo';

type ServiceProvider = 'apple' | 'google';

const App: React.FC = () => {
  // removed auth usage to simplify: app runs without login
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [userProfile, setUserProfile] = useState<UserProfile | null>(() => {
    const savedProfile = localStorage.getItem('userProfile');
    return savedProfile ? JSON.parse(savedProfile) : null;
  });
  const [mealPlan, setMealPlan] = useState<MealPlan | null>(() => {
      const savedPlan = localStorage.getItem('mealPlan');
      return savedPlan ? JSON.parse(savedPlan) : null;
  });
  const [meals, setMeals] = useState<Meal[]>(MOCK_MEALS);
  const [activeTab, setActiveTab] = useState<NavigationTab>('dashboard');
  const [healthData, setHealthData] = useState<HealthData | null>(null);
  const [connectedService, setConnectedService] = useState<ServiceProvider | null>(null);
  const [voiceModeEnabled, setVoiceModeEnabled] = useState<boolean>(() => {
    return localStorage.getItem('voiceModeEnabled') === 'true';
  });
  const [isPremium, setIsPremium] = useState<boolean>(() => {
      return localStorage.getItem('isPremium') === 'true';
  });
  const [justUpgraded, setJustUpgraded] = useState<boolean>(false);

  // Theme effect
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  // Health Service Connection Check
  useEffect(() => {
    const checkConnection = async () => {
      const service = await healthService.getConnectedService();
      setConnectedService(service);
      if (service && isPremium) {
        try {
            const data = await healthService.syncData();
            setHealthData(data);
        } catch (e) {
            console.error("Failed to auto-sync health data on startup", e);
        }
      }
    };
    checkConnection();
  }, [isPremium]);

  // Persist user data
  useEffect(() => {
      if (userProfile) {
          localStorage.setItem('userProfile', JSON.stringify(userProfile));
      }
  }, [userProfile]);

  useEffect(() => {
      if (mealPlan) {
          localStorage.setItem('mealPlan', JSON.stringify(mealPlan));
      }
  }, [mealPlan]);

  const handleVoiceModeChange = (enabled: boolean) => {
    localStorage.setItem('voiceModeEnabled', String(enabled));
    setVoiceModeEnabled(enabled);
  };

  const handlePremiumChange = (isPro: boolean) => {
    localStorage.setItem('isPremium', String(isPro));
    setIsPremium(isPro);
    if (isPro) {
        setJustUpgraded(true);
    }
    if (!isPro) {
        // Disconnect health services if user is no longer premium
        healthService.disconnect();
        setConnectedService(null);
        setHealthData(null);
    }
  };

  const toggleTheme = () => {
    setTheme(prevTheme => (prevTheme === 'light' ? 'dark' : 'light'));
  };

  const handleProfileSubmit = (profile: UserProfile) => {
    setUserProfile(profile);
  };

  const handleMealPlanSubmit = (plan: MealPlan, updatedProfile: UserProfile) => {
      setMealPlan(plan);
      setUserProfile(updatedProfile); // Save updated profile with diet preferences
  };

  const addMeal = useCallback((meal: Omit<Meal, 'id'>) => {
    setMeals(prevMeals => [...prevMeals, { ...meal, id: Date.now() }]);
    setActiveTab('dashboard');
  }, []);

  const todayMeals = meals.filter(meal => new Date(meal.date).toDateString() === new Date().toDateString());
  const totalCaloriesToday = todayMeals.reduce((total, meal) => total + meal.totalCalories, 0);

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard userProfile={userProfile!} todayMeals={todayMeals} totalCaloriesToday={totalCaloriesToday} healthData={healthData} activitySource={connectedService} isPremium={isPremium} onUpgrade={() => setActiveTab('settings')} />;
      case 'mealPlan':
        if (justUpgraded) {
            return <UpgradeSuccess onDone={() => setJustUpgraded(false)} />;
        }
        return isPremium
            ? <MealPlanComponent mealPlan={mealPlan!} onRegenerate={setMealPlan} userProfile={userProfile!} />
            : <UpgradeScreen onUpgrade={handlePremiumChange} />;
      case 'add':
        return <AddMealForm onMealAdded={addMeal} />;
      case 'chat':
        return <AIChat voiceModeEnabled={voiceModeEnabled} />;
      case 'progress':
          return <MonthlyReport meals={meals} userProfile={userProfile!} healthData={healthData} />;
      case 'settings':
          return <Settings 
                    onBack={() => setActiveTab('dashboard')} 
                    onHealthDataSync={setHealthData}
                    onConnectionChange={setConnectedService}
                    initialConnectedService={connectedService}
                    voiceModeEnabled={voiceModeEnabled}
                    onVoiceModeChange={handleVoiceModeChange}
                    isPremium={isPremium}
                    onIsPremiumChange={handlePremiumChange}
                  />;
      default:
        return <Dashboard userProfile={userProfile!} todayMeals={todayMeals} totalCaloriesToday={totalCaloriesToday} healthData={healthData} activitySource={connectedService} isPremium={isPremium} onUpgrade={() => setActiveTab('settings')} />;
    }
  };

  // If profile not set, show profile setup (no login required)
  if (!userProfile) {
    return (
      <div className="bg-background-light dark:bg-background-dark min-h-screen">
        <ProfileSetup onSubmit={handleProfileSubmit} />
      </div>
    );
  }

  // If meal plan not generated yet, show meal plan setup
  if (!mealPlan) {
      return (
          <div className="bg-background-light dark:bg-background-dark min-h-screen">
            <MealPlanSetup userProfile={userProfile} onSubmit={handleMealPlanSubmit} />
          </div>
      );
  }

  // Main app view
  return (
    <div className="bg-background-light dark:bg-background-dark min-h-screen font-sans text-text dark:text-text-dark">
      <div id="print-area" className="container mx-auto max-w-lg p-4 pb-24">
        <header className="flex justify-between items-center mb-6 no-print">
          <Logo />
          <div className="flex items-center gap-2">
            <button onClick={() => setActiveTab('settings')} className="p-2 rounded-full bg-gray-200 dark:bg-background-darker">
              <SettingsIcon />
            </button>
            <button onClick={toggleTheme} className="p-2 rounded-full bg-gray-200 dark:bg-background-darker">
              {theme === 'light' ? '🌙' : '☀️'}
            </button>
          </div>
        </header>
        <main>{renderContent()}</main>
      </div>
      {activeTab !== 'settings' && <BottomNav activeTab={activeTab} onTabChange={setActiveTab} />}
    </div>
  );
};

export default App;

