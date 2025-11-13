import React, { useState, useEffect, useCallback } from 'react';
import { HealthData } from '../types';
import { healthService } from '../services/healthService';
import { BackIcon } from './icons/BackIcon';
import { CrownIcon } from './icons/CrownIcon';

type ServiceProvider = 'apple' | 'google';

interface SettingsProps {
  onBack: () => void;
  onHealthDataSync: (data: HealthData | null) => void;
  onConnectionChange: (service: ServiceProvider | null) => void;
  initialConnectedService: ServiceProvider | null;
  voiceModeEnabled: boolean;
  onVoiceModeChange: (enabled: boolean) => void;
  isPremium: boolean;
  onIsPremiumChange: (isPro: boolean) => void;
}

const Toggle: React.FC<{ checked: boolean, onChange: () => void, disabled?: boolean }> = ({ checked, onChange, disabled = false }) => (
    <label className="relative inline-flex items-center cursor-pointer">
        <input type="checkbox" checked={checked} onChange={onChange} className="sr-only peer" disabled={disabled} />
        <div className={`w-11 h-6 bg-gray-200 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 ${disabled ? 'cursor-not-allowed' : ''} ${checked ? 'peer-checked:bg-primary' : 'peer-checked:bg-secondary'}`}></div>
    </label>
);


const Settings: React.FC<SettingsProps> = ({ onBack, onHealthDataSync, onConnectionChange, initialConnectedService, voiceModeEnabled, onVoiceModeChange, isPremium, onIsPremiumChange }) => {
  const [connectedService, setConnectedService] = useState<ServiceProvider | null>(initialConnectedService);
  const [isSyncing, setIsSyncing] = useState(false);
  const [healthData, setHealthData] = useState<HealthData | null>(null);
  const [error, setError] = useState('');

  const handleSync = useCallback(async () => {
    if (!connectedService || !isPremium) return;
    setIsSyncing(true);
    setError('');
    try {
      const data = await healthService.syncData();
      setHealthData(data);
      onHealthDataSync(data);
    } catch (e: any) {
      setError(e.message || 'Falha ao sincronizar dados.');
    } finally {
      setIsSyncing(false);
    }
  }, [onHealthDataSync, connectedService, isPremium]);
  
  useEffect(() => {
    setConnectedService(initialConnectedService);
  }, [initialConnectedService]);

  useEffect(() => {
    if(connectedService && isPremium) {
        handleSync();
    }
  }, [connectedService, handleSync, isPremium]);

  const handleToggleConnection = async (service: ServiceProvider) => {
    if (!isPremium) {
        setError("Este é um recurso PRO. Ative a assinatura para conectar.");
        return;
    }
    setError('');
    if (service === connectedService) {
        await healthService.disconnect();
        setConnectedService(null);
        onConnectionChange(null);
        setHealthData(null);
        onHealthDataSync(null);
        return;
    }

    try {
        const permission = await healthService.connect(service);
        if (permission) {
            setConnectedService(service);
            onConnectionChange(service);
        }
    } catch (e: any) {
        setError(e.message || 'Não foi possível solicitar permissão.');
    }
  };

  const renderIntegrationSection = (
    service: ServiceProvider, 
    name: string,
    description: string
  ) => (
    <div className="p-4 bg-white dark:bg-background-darker rounded-xl shadow-md space-y-4">
      <h3 className="text-lg font-semibold">{name}</h3>
      <p className="text-sm text-text-light dark:text-gray-400">{description}</p>
      
      <div className="flex justify-between items-center py-2">
          <span className={`font-medium ${!isPremium ? 'text-gray-400 dark:text-gray-500' : ''}`}>Conectar com o {name.split('(')[0].trim()}</span>
          <Toggle checked={connectedService === service} onChange={() => handleToggleConnection(service)} disabled={!isPremium} />
      </div>
      
      {isPremium && connectedService === service && (
          <div className="border-t border-gray-200 dark:border-gray-700 pt-4 space-y-4">
              <button 
                  onClick={handleSync} 
                  disabled={isSyncing}
                  className="w-full px-4 py-2 text-primary font-semibold rounded-lg border border-primary hover:bg-primary-light dark:hover:bg-background-darker/80 disabled:opacity-50"
              >
                  {isSyncing ? 'Sincronizando...' : 'Sincronizar dados agora'}
              </button>
              {healthData && !isSyncing && (
                  <div className="space-y-2 text-sm">
                      <div className="flex justify-between"><span>Passos de hoje:</span> <span className="font-semibold">{healthData.steps.toLocaleString('pt-BR')}</span></div>
                      <div className="flex justify-between"><span>Distância percorrida:</span> <span className="font-semibold">{healthData.distance.toLocaleString('pt-BR')} km</span></div>
                      <div className="flex justify-between"><span>Calorias gastas em atividades:</span> <span className="font-semibold">{healthData.activeCalories.toLocaleString('pt-BR')} kcal</span></div>
                  </div>
              )}
          </div>
      )}
    </div>
  );


  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <button onClick={onBack} className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-background-darker">
            <BackIcon />
        </button>
        <h2 className="text-2xl font-bold">Configurações</h2>
      </div>

       <div className="space-y-2">
        <div className="flex items-center gap-2">
            <CrownIcon className="text-yellow-500" />
            <h3 className="text-lg font-semibold">Nutricionista 24hrs PRO</h3>
        </div>
        <div className="p-4 bg-white dark:bg-background-darker rounded-xl shadow-md">
            <div className="flex justify-between items-center">
                <div className="pr-4">
                    <p className="font-medium">Ativar Assinatura PRO</p>
                    <p className="text-sm text-text-light dark:text-gray-400">Desbloqueie a integração com apps de saúde, ajuste automático de calorias e mais.</p>
                </div>
                <Toggle checked={isPremium} onChange={() => onIsPremiumChange(!isPremium)} />
            </div>
        </div>
      </div>
      
      <div className="space-y-4">
        <div className="flex items-center gap-2">
         <h3 className="text-lg font-semibold">Integrações de Atividade</h3>
         {!isPremium && <span className="text-xs font-bold text-yellow-500 bg-yellow-100 dark:bg-yellow-900/50 px-2 py-1 rounded-full">PRO</span>}
        </div>
        {renderIntegrationSection(
            'apple',
            'Apple Saúde (Health)',
            'Permita que o aplicativo acesse seus dados de saúde para um cálculo mais preciso de calorias.'
        )}
        {renderIntegrationSection(
            'google',
            'Google Fit',
            'Permita que o aplicativo acesse seus dados do Google Fit para um cálculo mais preciso de calorias.'
        )}
      </div>
      
      <div className="space-y-2">
        <h3 className="text-lg font-semibold">Nutricionista 24hrs (Clara)</h3>
        <div className="p-4 bg-white dark:bg-background-darker rounded-xl shadow-md">
            <div className="flex justify-between items-center">
                <div className="pr-4">
                    <p className="font-medium">Ativar modo de voz</p>
                    <p className="text-sm text-text-light dark:text-gray-400">Ouça as respostas da Clara automaticamente.</p>
                </div>
                <Toggle checked={voiceModeEnabled} onChange={() => onVoiceModeChange(!voiceModeEnabled)} />
            </div>
        </div>
      </div>

      {error && <p className="text-red-500 text-sm text-center pt-2">{error}</p>}
    </div>
  );
};

export default Settings;