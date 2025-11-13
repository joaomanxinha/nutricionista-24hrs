import { HealthData } from '../types';

const CONNECTED_SERVICE_KEY = 'activity_service_connected';

type ServiceProvider = 'apple' | 'google';

// Generate some random-ish mock data
const generateMockData = (): HealthData => {
    const steps = Math.floor(Math.random() * 6000) + 1500; // 1500-7500 steps
    const distance = parseFloat((steps / 1300).toFixed(2)); // avg 1300 steps/km
    const activeCalories = Math.floor(steps / 20); // avg 1 calorie per 20 steps
    return { steps, distance, activeCalories };
};

const appleHealthService = {
  async requestPermission(): Promise<boolean> {
    return window.confirm(
      'Permita que o Nutricionista 24hrs acesse seus dados de saúde e atividade do Apple Saúde (HealthKit) para um cálculo mais preciso de calorias.'
    );
  },
  async syncData(): Promise<HealthData> {
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 800));
    return generateMockData();
  },
};

const googleFitService = {
  async requestPermission(): Promise<boolean> {
    return window.confirm(
      'Permita que o Nutricionista 24hrs acesse seus dados do Google Fit para um cálculo mais preciso de calorias.'
    );
  },
  async syncData(): Promise<HealthData> {
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 800));
    return generateMockData();
  },
};

const services: Record<ServiceProvider, typeof appleHealthService> = {
  apple: appleHealthService,
  google: googleFitService,
};

export const healthService = {
  async getConnectedService(): Promise<ServiceProvider | null> {
    const service = localStorage.getItem(CONNECTED_SERVICE_KEY);
    if (service === 'apple' || service === 'google') {
      return service;
    }
    return null;
  },

  async connect(service: ServiceProvider): Promise<boolean> {
    const permissionGranted = await services[service].requestPermission();
    if (permissionGranted) {
      localStorage.setItem(CONNECTED_SERVICE_KEY, service);
    }
    return permissionGranted;
  },

  async disconnect(): Promise<void> {
    localStorage.removeItem(CONNECTED_SERVICE_KEY);
  },

  async syncData(): Promise<HealthData> {
    const connectedService = await this.getConnectedService();
    if (!connectedService) {
      throw new Error('Nenhum serviço de atividade conectado.');
    }
    return services[connectedService].syncData();
  },
};