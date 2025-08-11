import React, { useState, useEffect } from 'react';
import type { Message } from '../types';
import { Role } from '../types';
import { BotIcon, UserIcon, SpeakerIcon, StopCircleIcon } from './Icons';

interface ChatMessageProps {
  message: Message;
}

const MarkdownRenderer: React.FC<{ text: string }> = ({ text }) => {
    // Simple renderer that handles newlines and bold text
    const formatText = (inputText: string) => {
        return inputText
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') // Bold
            .replace(/\n/g, '<br />'); // Newlines
    };

    return <div dangerouslySetInnerHTML={{ __html: formatText(text) }} />;
};

const ChatMessage: React.FC<ChatMessageProps> = ({ message }) => {
  const isModel = message.role === Role.MODEL;
  const [americanVoice, setAmericanVoice] = useState<SpeechSynthesisVoice | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);

  useEffect(() => {
    const getVoices = () => {
      const voices = window.speechSynthesis.getVoices();
      // Prioritize a high-quality Google voice if available, otherwise take the first en-US voice.
      const usVoice = voices.find(v => v.lang === 'en-US' && v.name.includes('Google')) || voices.find(v => v.lang === 'en-US');
      setAmericanVoice(usVoice || null);
    };

    // Voices load asynchronously.
    getVoices();
    if (speechSynthesis.onvoiceschanged !== undefined) {
      speechSynthesis.onvoiceschanged = getVoices;
    }

    // Cleanup speech if the component unmounts or the message id changes.
    return () => {
        window.speechSynthesis.cancel();
    };
  }, [message.id]);

  const handleSpeak = () => {
    if (!americanVoice || !message.text) return;

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    window.speechSynthesis.cancel(); // Stop any currently playing speech
    
    // Clean text by removing markdown for better pronunciation
    const textToSpeak = message.text.replace(/\*\*/g, '');
    
    if (!textToSpeak.trim()) return;

    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    utterance.voice = americanVoice;
    utterance.pitch = 1;
    utterance.rate = 1;

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = (e) => {
        console.error("SpeechSynthesis Error:", e);
        setIsSpeaking(false);
    };

    window.speechSynthesis.speak(utterance);
  };
  
  // Only show speaker icon if there's English alphabet characters in the message.
  const hasEnglish = /[a-zA-Z]/.test(message.text);

  return (
    <div className={`flex items-start gap-3 ${isModel ? 'justify-start' : 'justify-end'}`}>
      {isModel && (
        <div className="w-8 h-8 flex-shrink-0 bg-blue-500 rounded-full flex items-center justify-center">
            <BotIcon className="w-5 h-5 text-white" />
        </div>
      )}
      
      <div 
        className={`max-w-xl p-4 rounded-2xl shadow-sm ${
          isModel 
          ? 'bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-tl-none' 
          : 'bg-blue-500 text-white rounded-br-none'
        }`}
      >
        <div className="prose prose-sm dark:prose-invert max-w-none whitespace-pre-wrap">
            <MarkdownRenderer text={message.text} />
        </div>
      </div>

      {isModel && americanVoice && hasEnglish && (
        <button
          onClick={handleSpeak}
          className="self-center text-gray-400 hover:text-blue-500 p-1 rounded-full hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors focus:outline-none"
          aria-label={isSpeaking ? "Stop speaking" : "Read text aloud"}
        >
          {isSpeaking ? (
            <StopCircleIcon className="w-5 h-5 text-blue-500" />
          ) : (
            <SpeakerIcon className="w-5 h-5" />
          )}
        </button>
      )}

      {!isModel && (
        <div className="w-8 h-8 flex-shrink-0 bg-gray-300 dark:bg-gray-600 rounded-full flex items-center justify-center">
            <UserIcon className="w-5 h-5 text-gray-600 dark:text-gray-300" />
        </div>
      )}
    </div>
  );
};

export default ChatMessage;