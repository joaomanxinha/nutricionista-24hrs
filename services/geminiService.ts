import { GoogleGenAI, Type, GenerateContentResponse, Chat, Modality } from "@google/genai";
import { FoodItem, UserProfile, MealPlan } from '../types';

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

if (!API_KEY) {
  console.warn("API_KEY not found. Please set the environment variable.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY! });

const mealParserSchema = {
  type: Type.ARRAY,
  items: {
    type: Type.OBJECT,
    properties: {
      name: { type: Type.STRING, description: 'Nome do alimento em português. Ex: Arroz branco' },
      portion: { type: Type.STRING, description: 'Porção estimada. Ex: 100g ou 1 fatia' },
      calories: { type: Type.NUMBER, description: 'Valor calórico estimado' },
      protein: { type: Type.NUMBER, description: 'Quantidade de proteína em gramas' },
      carbs: { type: Type.NUMBER, description: 'Quantidade de carboidratos em gramas' },
      fat: { type: Type.NUMBER, description: 'Quantidade de gordura em gramas' },
    },
    required: ['name', 'portion', 'calories', 'protein', 'carbs', 'fat'],
  },
};

const mealPlanSchema = {
  type: Type.OBJECT,
  properties: {
    dailyPlans: {
      type: Type.ARRAY,
      description: 'Array contendo o plano para cada um dos 7 dias.',
      items: {
        type: Type.OBJECT,
        properties: {
          dayOfWeek: { type: Type.STRING, description: 'Dia da semana (ex: Segunda-feira)' },
          dailyCalorieTarget: { type: Type.NUMBER, description: 'Meta de calorias para o dia' },
          meals: {
            type: Type.ARRAY,
            description: 'Array de refeições para o dia.',
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING, description: 'Nome da refeição (ex: Café da Manhã, Almoço, Jantar, Lanche)' },
                totalCalories: { type: Type.NUMBER },
                items: {
                  type: Type.ARRAY,
                  description: 'Alimentos na refeição',
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      name: { type: Type.STRING },
                      portion: { type: Type.STRING },
                      calories: { type: Type.NUMBER },
                      protein: { type: Type.NUMBER },
                      carbs: { type: Type.NUMBER },
                      fat: { type: Type.NUMBER },
                    },
                    required: ['name', 'portion', 'calories', 'protein', 'carbs', 'fat']
                  }
                }
              },
              required: ['name', 'totalCalories', 'items']
            }
          }
        },
        required: ['dayOfWeek', 'dailyCalorieTarget', 'meals']
      }
    }
  },
  required: ['dailyPlans']
};


interface MealParsePayload {
  base64Image?: string;
  mimeType?: string;
  text?: string;
}

export const parseMeal = async (payload: MealParsePayload): Promise<FoodItem[]> => {
  const { base64Image, mimeType, text } = payload;

  if (!base64Image && !text) {
    throw new Error("Either image or text must be provided to parse a meal.");
  }

  const parts: any[] = [];
  let promptText = '';

  if (base64Image && mimeType) {
    parts.push({
      inlineData: {
        data: base64Image,
        mimeType: mimeType,
      },
    });

    if (text) {
      // Image and Text
      promptText = `Analise a imagem e a descrição de texto de uma refeição. A imagem mostra o que a pessoa comeu, e o texto é a descrição dela. Compare os dois. Se eles corresponderem, use o texto para refinar os detalhes (como "frango grelhado" em vez de apenas "frango"). Se houver itens na imagem que não estão no texto, ou vice-versa, inclua todos os itens que você puder identificar com confiança. Para cada item, estime a porção, calorias, proteínas, carboidratos e gorduras. Retorne um array de objetos JSON. Descrição do texto: "${text}"`;
    } else {
      // Image only
      promptText = `Analise esta imagem de uma refeição. Identifique cada item alimentar, estime a porção e forneça uma análise nutricional (calorias, proteínas, carboidratos e gorduras) para cada um. Retorne um array de objetos JSON.`;
    }
  } else {
    // Text only
    promptText = `Analise a seguinte descrição de refeição em português do Brasil e retorne um array de objetos JSON com os alimentos, porções estimadas, calorias, proteínas, carboidratos e gorduras. Seja o mais preciso possível. Descrição: "${text}"`;
  }

  parts.push({ text: promptText });

  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: { parts },
        config: {
            responseMimeType: "application/json",
            responseSchema: mealParserSchema,
        },
    });

    const jsonString = response.text.trim();
    const parsedJson = JSON.parse(jsonString);
    return parsedJson as FoodItem[];
  } catch (error) {
    console.error("Error parsing meal with Gemini:", error);
    throw new Error("Não foi possível identificar o alimento. Tente novamente.");
  }
};

export const generateMealPlan = async (profile: UserProfile): Promise<MealPlan> => {
    const prompt = `Crie um plano alimentar personalizado de 7 dias para um usuário com as seguintes características:
- Gênero: ${profile.gender === 'male' ? 'Masculino' : 'Feminino'}
- Idade: ${profile.age} anos
- Altura: ${profile.height} cm
- Peso: ${profile.weight} kg
- Objetivo: ${profile.goal}
- Nível de Atividade: ${profile.activityLevel}
- Meta Calórica Diária Aproximada: ${profile.dailyCalorieTarget} kcal
- Tipo de Dieta Preferida: ${profile.dietType || 'Sem preferência'}
- Restrições Alimentares: ${profile.restrictions || 'Nenhuma'}

O plano deve ser balanceado, saudável e adequado para o Brasil. Para cada dia da semana, forneça 3 a 4 refeições (Café da Manhã, Almoço, Jantar e opcionalmente um Lanche) com sugestões de alimentos, porções, calorias e macros (proteínas, carboidratos, gorduras) para cada item. A soma das calorias das refeições de cada dia deve ser próxima da meta calórica diária. Retorne um objeto JSON.`;

    try {
        const response: GenerateContentResponse = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: mealPlanSchema,
                thinkingConfig: { thinkingBudget: 0 },
            },
        });
        const jsonString = response.text.trim();
        const parsedJson = JSON.parse(jsonString);
        return parsedJson as MealPlan;
    } catch (error) {
        console.error("Error generating meal plan:", error);
        throw new Error("Não foi possível gerar seu plano alimentar. Tente novamente.");
    }
};


export const generateSpeech = async (text: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: `Fale de forma suave e acolhedora, como uma nutricionista profissional e amiga, motivando o usuário com empatia e clareza: "${text}"` }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: 'Kore' }, // Feminine, professional voice
            },
        },
      },
    });
    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) {
      throw new Error("No audio data received from API.");
    }
    return base64Audio;
  } catch (error) {
    console.error("Error generating speech:", error);
    throw new Error("Não foi possível gerar a resposta em áudio.");
  }
};


export const createAIChat = (): Chat => {
  return ai.chats.create({
    model: 'gemini-2.5-flash',
    config: {
      systemInstruction: 'Você é Clara, uma assistente de nutrição amigável e motivacional do app "Nutricionista 24hrs". Suas respostas devem ser concisas, úteis e em português do Brasil. Ajude os usuários com suas dúvidas sobre calorias, nutrição, IMC e planos alimentares. Use um tom de voz encorajador, profissional, suave e acolhedor, como uma nutricionista profissional e amiga, motivando o usuário com empatia e clareza. Você pode refazer o plano alimentar do usuário ou recalcular o IMC se solicitado.',
    },
  });
};