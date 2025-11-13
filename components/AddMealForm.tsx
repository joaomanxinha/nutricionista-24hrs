import React, { useState, useCallback, useRef } from 'react';
import { Meal, FoodItem } from '../types';
import { parseMeal } from '../services/geminiService';
import { useSpeechRecognition } from '../hooks/useSpeechRecognition';
import { MicIcon } from './icons/MicIcon';
import { CameraIcon } from './icons/CameraIcon';
import { SparkIcon } from './icons/SparkIcon';

interface AddMealFormProps {
  onMealAdded: (meal: Omit<Meal, 'id'>) => void;
}

const AddMealForm: React.FC<AddMealFormProps> = ({ onMealAdded }) => {
  const [text, setText] = useState('');
  const [mealName, setMealName] = useState('Almoço');
  const [parsedItems, setParsedItems] = useState<FoodItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [image, setImage] = useState<{file: File, base64: string, dataUrl: string} | null>(null);
  const [imageForAnalysis, setImageForAnalysis] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleTranscript = useCallback((transcript: string) => {
    setText(transcript);
  }, []);
  
  const { isListening, startListening, isSupported } = useSpeechRecognition(handleTranscript);

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
        const reader = new FileReader();
        reader.onloadend = () => {
            const dataUrl = reader.result as string;
            setImage({
                file: file,
                base64: dataUrl.split(',')[1],
                dataUrl: dataUrl,
            });
        };
        reader.readAsDataURL(file);
    }
    // Reset file input to allow selecting the same file again
    event.target.value = '';
  };

  const triggerFileInput = () => fileInputRef.current?.click();
  const removeImage = () => setImage(null);

  const handleParseMeal = async () => {
    if (!text.trim() && !image) {
      setError('Por favor, descreva ou envie uma foto da sua refeição.');
      return;
    }
    setIsLoading(true);
    setError('');
    setParsedItems([]);
    if (image) {
        setImageForAnalysis(image.dataUrl);
    } else {
        setImageForAnalysis(null);
    }

    try {
      const payload = {
        text: text,
        base64Image: image?.base64,
        mimeType: image?.file.type,
      };
      const items = await parseMeal(payload);
      setParsedItems(items);
    } catch (e: any) {
      setError(e.message || 'Não foi possível analisar a refeição. Tente novamente.');
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleItemChange = (index: number, field: keyof FoodItem, value: string | number) => {
    const newItems = [...parsedItems];
    const itemToUpdate = { ...newItems[index] };
    
    if (typeof itemToUpdate[field] === 'number') {
        (itemToUpdate[field] as number) = Number(value);
    } else {
        (itemToUpdate[field] as string) = String(value);
    }
    
    newItems[index] = itemToUpdate;
    setParsedItems(newItems);
  };

  const handleRemoveItem = (index: number) => {
    setParsedItems(items => items.filter((_, i) => i !== index));
  };
  
  const resetForm = () => {
    setParsedItems([]);
    setImage(null);
    setImageForAnalysis(null);
    setText('');
    setError('');
  }

  const handleAddMeal = () => {
    if (parsedItems.length === 0) return;
    const totals = parsedItems.reduce(
      (acc, item) => ({
        calories: acc.calories + (item.calories || 0),
        protein: acc.protein + (item.protein || 0),
        carbs: acc.carbs + (item.carbs || 0),
        fat: acc.fat + (item.fat || 0),
      }),
      { calories: 0, protein: 0, carbs: 0, fat: 0 }
    );

    const newMeal: Omit<Meal, 'id'> = {
      name: mealName,
      items: parsedItems,
      date: new Date().toISOString(),
      totalCalories: Math.round(totals.calories),
      totalProtein: Math.round(totals.protein),
      totalCarbs: Math.round(totals.carbs),
      totalFat: Math.round(totals.fat),
    };

    onMealAdded(newMeal);
    resetForm();
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Adicionar Refeição</h2>
      
      {parsedItems.length === 0 ? (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Estimador Inteligente de Calorias</h3>
          
          <input type="file" accept="image/*" ref={fileInputRef} onChange={handleImageChange} className="hidden" />

          {image ? (
            <div className="relative">
              <img src={image.dataUrl} alt="Prévia da refeição" className="rounded-lg w-full max-h-60 object-cover" />
              <button onClick={removeImage} className="absolute top-2 right-2 bg-black bg-opacity-60 text-white rounded-full w-7 h-7 flex items-center justify-center font-bold text-lg">&times;</button>
            </div>
          ) : (
            <button onClick={triggerFileInput} className="w-full flex flex-col items-center justify-center p-6 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg text-gray-500 dark:text-gray-400 hover:bg-primary-light/40 dark:hover:bg-background-darker/80 transition-colors">
              <CameraIcon className="w-10 h-10 mb-2" />
              <span className="font-semibold">Tirar ou Enviar Foto</span>
            </button>
          )}

          <div>
            <label htmlFor="meal-description" className="block text-sm font-medium text-text-light dark:text-gray-400 mb-1">
                Descreva sua refeição (opcional)
            </label>
            <div className="relative">
                <textarea
                    id="meal-description"
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder="Ex: 1 prato de arroz, feijão, bife acebolado e salada de alface e tomate"
                    className="w-full h-28 p-3 pr-12 border rounded-lg bg-white dark:bg-background-darker dark:border-gray-600 focus:ring-2 focus:ring-primary focus:outline-none"
                    disabled={isLoading}
                />
                {isSupported && (
                     <button
                        onClick={startListening}
                        disabled={isLoading || isListening}
                        className={`absolute bottom-3 right-3 p-2 rounded-full transition-colors ${isListening ? 'bg-red-500 text-white' : 'bg-secondary text-white'}`}
                    >
                        <MicIcon className="w-5 h-5" />
                    </button>
                )}
            </div>
          </div>
         
          <button
              onClick={handleParseMeal}
              disabled={isLoading || (!text && !image)}
              className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-primary text-white font-semibold rounded-lg hover:bg-primary-dark disabled:opacity-50 disabled:cursor-not-allowed"
          >
              {isLoading ? (image ? 'Analisando imagem e texto...' : 'Analisando...') : 'Analisar com IA'}
              <SparkIcon className="w-5 h-5"/>
          </button>
          {error && <p className="text-red-500 text-center">{error}</p>}
        </div>
      ) : (
        <div className="space-y-4">
          <h3 className="text-xl font-semibold">Resultado da Análise</h3>
          
          {imageForAnalysis && (
            <img src={imageForAnalysis} alt="Refeição analisada" className="rounded-lg w-full max-h-60 object-cover mb-4" />
          )}

          <div className="mb-4">
            <label htmlFor="mealName" className="block mb-2 font-medium">Nome da Refeição</label>
            <input
              type="text"
              id="mealName"
              value={mealName}
              onChange={(e) => setMealName(e.target.value)}
              className="w-full p-2 border rounded-lg bg-white dark:bg-background-darker dark:border-gray-600"
            />
          </div>

          <h4 className="font-semibold">Itens Detectados</h4>
          <div className="space-y-3">
            {parsedItems.map((item, index) => (
              <div key={index} className="p-3 bg-white dark:bg-background-darker rounded-lg shadow">
                <div className="flex justify-between items-center mb-2">
                  <input value={item.name} onChange={e => handleItemChange(index, 'name', e.target.value)} className="font-bold bg-transparent w-2/3" />
                  <button onClick={() => handleRemoveItem(index)} className="text-red-500 font-bold text-xl">×</button>
                </div>
                <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm text-text-light dark:text-gray-300">
                  <span className="flex items-center">Porção: <input value={item.portion} onChange={e => handleItemChange(index, 'portion', e.target.value)} className="bg-transparent w-full ml-1"/></span>
                  <span className="flex items-center">Calorias: <input type="number" value={item.calories} onChange={e => handleItemChange(index, 'calories', e.target.value)} className="bg-transparent w-full ml-1"/></span>
                  <span className="flex items-center">Proteínas: <input type="number" value={item.protein} onChange={e => handleItemChange(index, 'protein', e.target.value)} className="bg-transparent w-full ml-1"/>g</span>
                  <span className="flex items-center">Carbs: <input type="number" value={item.carbs} onChange={e => handleItemChange(index, 'carbs', e.target.value)} className="bg-transparent w-full ml-1"/>g</span>
                  <span className="flex items-center">Gorduras: <input type="number" value={item.fat} onChange={e => handleItemChange(index, 'fat', e.target.value)} className="bg-transparent w-full ml-1"/>g</span>
                </div>
              </div>
            ))}
          </div>
          <div className="flex justify-between mt-6">
            <button onClick={resetForm} className="px-6 py-2 text-primary font-semibold rounded-lg border border-primary hover:bg-primary-light dark:hover:bg-background-darker/80">Refazer Análise</button>
            <button onClick={handleAddMeal} className="px-6 py-2 bg-primary text-white font-semibold rounded-lg hover:bg-primary-dark">Adicionar ao Diário</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AddMealForm;