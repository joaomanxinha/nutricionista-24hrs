import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Chat } from '@google/genai';
import { ChatMessage } from '../types';
import { createAIChat, generateSpeech } from '../services/geminiService';
import { useSpeechRecognition } from '../hooks/useSpeechRecognition';
import { MicIcon } from './icons/MicIcon';
import { SpeakerIcon } from './icons/SpeakerIcon';

// Audio decoding helpers from Gemini documentation
function decode(base64: string): Uint8Array {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}


const AIChat: React.FC<{ voiceModeEnabled: boolean }> = ({ voiceModeEnabled }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: 0, sender: 'ai', text: 'Olá! Sou a Clara, sua Nutricionista 24hrs. Estou aqui para te ajudar a entender melhor sua alimentação, calcular seu IMC e manter hábitos saudáveis — 24 horas por dia!' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isTtsLoading, setIsTtsLoading] = useState<number | null>(null);
  const [playingMessageId, setPlayingMessageId] = useState<number | null>(null);
  
  const chatRef = useRef<Chat | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const audioSourceRef = useRef<AudioBufferSourceNode | null>(null);

  const handleTranscript = useCallback((transcript: string) => {
    setInput(transcript);
  }, []);
  const { isListening, startListening, isSupported } = useSpeechRecognition(handleTranscript);

  useEffect(() => {
    chatRef.current = createAIChat();
    // Ensure AudioContext is initialized only once in a user-gesture-free way if possible
    // It's better to create it on first user interaction (like a click)
    // For this app's flow, useEffect is okay.
    // FIX: Use a type-safe assertion for `webkitAudioContext` to support older browsers like Safari.
    const AudioContext = window.AudioContext || (window as unknown as { webkitAudioContext: typeof window.AudioContext }).webkitAudioContext;
    if (!audioContextRef.current && AudioContext) {
        audioContextRef.current = new AudioContext({ sampleRate: 24000 });
    }
    
    return () => { // Cleanup on unmount
        stopPlayback();
        audioContextRef.current?.close();
    }
  }, []);
  
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);
  
  const stopPlayback = () => {
    if (audioSourceRef.current) {
        audioSourceRef.current.onended = null; // Prevent onended from firing on manual stop
        audioSourceRef.current.stop();
        audioSourceRef.current.disconnect();
        audioSourceRef.current = null;
    }
    setPlayingMessageId(null);
  };

  const playAudio = async (text: string, messageId: number) => {
    if (!audioContextRef.current) return;
    if (audioContextRef.current.state === 'suspended') {
        audioContextRef.current.resume();
    }
    stopPlayback(); // Stop any currently playing audio
    setIsTtsLoading(messageId);
    setPlayingMessageId(messageId);

    try {
        const base64Audio = await generateSpeech(text);
        const audioBytes = decode(base64Audio);
        const audioBuffer = await decodeAudioData(audioBytes, audioContextRef.current, 24000, 1);
        
        const source = audioContextRef.current.createBufferSource();
        source.buffer = audioBuffer;
        source.connect(audioContextRef.current.destination);
        source.start();
        
        source.onended = () => {
            // Check if it's the same message to avoid race conditions
            if (audioSourceRef.current === source) {
                setPlayingMessageId(null);
            }
        };
        audioSourceRef.current = source;
    } catch (error) {
        console.error("Error playing audio:", error);
        setPlayingMessageId(null);
    } finally {
        setIsTtsLoading(null);
    }
  };


  const handleSend = async () => {
    if (!input.trim() || !chatRef.current) return;

    const userMessage: ChatMessage = { id: Date.now(), sender: 'user', text: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const responseStream = await chatRef.current.sendMessageStream({ message: input });
      
      let aiResponseText = '';
      const aiMessageId = Date.now() + 1;
      setMessages(prev => [...prev, { id: aiMessageId, sender: 'ai', text: '' }]);

      for await (const chunk of responseStream) {
        aiResponseText += chunk.text;
        setMessages(prev => {
          const newMessages = [...prev];
          const lastMessage = newMessages[newMessages.length - 1];
          if (lastMessage && lastMessage.id === aiMessageId) {
             lastMessage.text = aiResponseText;
          }
          return newMessages;
        });
      }
      
      if (voiceModeEnabled && aiResponseText) {
          playAudio(aiResponseText, aiMessageId);
      }
    } catch (error) {
      console.error("AI chat error:", error);
      setMessages(prev => [...prev, { id: Date.now(), sender: 'ai', text: 'Desculpe, ocorreu um erro. Tente novamente.' }]);
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !isLoading) {
      handleSend();
    }
  };
  
  const handleSpeakerClick = (message: ChatMessage) => {
    if (playingMessageId === message.id) {
        stopPlayback();
    } else {
        playAudio(message.text, message.id);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-10rem)]">
      <h2 className="text-2xl font-bold mb-1">Nutricionista 24hrs</h2>
      <p className="text-sm text-text-light dark:text-gray-400 mb-4">com Clara, sua nutricionista virtual</p>
      
      <div className="flex-grow overflow-y-auto pr-2 space-y-4">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex items-end gap-2 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[calc(100%-3rem)] md:max-w-md lg:max-w-lg p-3 rounded-2xl ${msg.sender === 'user' ? 'bg-primary text-white rounded-br-none' : 'bg-white dark:bg-background-darker text-text dark:text-text-dark rounded-bl-none'}`}>
              <p className="break-words">{msg.text}</p>
            </div>
            {msg.sender === 'ai' && msg.text && (
                 <button onClick={() => handleSpeakerClick(msg)} className="p-1 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 disabled:opacity-50" disabled={isTtsLoading !== null && isTtsLoading !== msg.id} aria-label="Ouvir mensagem">
                    {isTtsLoading === msg.id ? (
                         <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
                    ) : (
                         <SpeakerIcon className={`w-5 h-5 ${playingMessageId === msg.id ? 'text-primary' : 'text-gray-500'}`} />
                    )}
                </button>
            )}
          </div>
        ))}
        {isLoading && messages[messages.length-1].sender === 'user' && (
             <div className="flex justify-start">
                <div className="max-w-xs md:max-w-md lg:max-w-lg p-3 rounded-2xl bg-white dark:bg-background-darker text-text dark:text-text-dark rounded-bl-none">
                    <div className="flex items-center space-x-2">
                        <div className="w-2 h-2 rounded-full bg-gray-400 animate-pulse"></div>
                        <div className="w-2 h-2 rounded-full bg-gray-400 animate-pulse [animation-delay:0.2s]"></div>
                        <div className="w-2 h-2 rounded-full bg-gray-400 animate-pulse [animation-delay:0.4s]"></div>
                    </div>
                </div>
            </div>
        )}
        <div ref={messagesEndRef} />
      </div>
      <div className="mt-4 flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder={isListening ? 'Estou ouvindo...' : 'Fale ou digite sua dúvida...'}
          className="flex-grow p-3 border rounded-lg bg-white dark:bg-background-darker dark:border-gray-600 focus:ring-2 focus:ring-primary focus:outline-none"
          disabled={isLoading}
        />
        {isSupported && (
            <button
                onClick={startListening}
                disabled={isLoading || isListening}
                className={`p-3 rounded-lg transition-colors ${isListening ? 'bg-red-500 text-white' : 'bg-secondary text-white'}`}
                aria-label={isListening ? 'Parar gravação' : 'Falar com a Clara'}
            >
                <MicIcon className="w-6 h-6" />
            </button>
        )}
        <button
          onClick={handleSend}
          disabled={isLoading || !input.trim()}
          className="px-4 py-2 bg-primary text-white font-semibold rounded-lg hover:bg-primary-dark disabled:bg-gray-400 disabled:cursor-not-allowed"
        >
          Enviar
        </button>
      </div>
       {voiceModeEnabled && <p className="text-center text-xs text-primary mt-2" aria-live="polite">🎧 Modo de voz da Clara ativado</p>}
    </div>
  );
};

export default AIChat;