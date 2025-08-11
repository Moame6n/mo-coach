
import React, { useState, useEffect, useRef } from 'react';
import type { Chat } from '@google/genai';
import type { Message } from './types';
import { Role } from './types';
import { initializeChat, sendMessage } from './services/geminiService';
import Header from './components/Header';
import Footer from './components/Footer';
import ChatInterface from './components/ChatInterface';

function App() {
  const [chat, setChat] = useState<Chat | null>(null);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'init',
      role: Role.MODEL,
      text: `أهلاً بيك! أنا "Mo teach"، مدرس الإنجليزية الذكي بتاعك.
أنا هنا عشان أساعدك تتعلم نطق الكلمات والجمل صح، ونفهم القواعد سوا.
جاهز تبدأ رحلتك في تعلم الإنجليزية؟

تقدر تسألني أي سؤال، تطلب شرح قاعدة، أو حتى ندردش بالإنجليزي.

قوللي، إيه هدفك من تعلم اللغة؟ (سفر، شغل، دراسة، أو فضول؟)`,
      timestamp: new Date(),
    },
  ]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const init = async () => {
      try {
        const chatSession = await initializeChat();
        setChat(chatSession);
      } catch (error) {
        console.error("Failed to initialize chat:", error);
        setMessages((prev) => [
          ...prev,
          {
            id: 'error-init',
            role: Role.MODEL,
            text: 'عفواً، حدث خطأ أثناء تجهيز البوت. برجاء التأكد من إعدادات مفتاح الـ API والمحاولة مرة أخرى.',
            timestamp: new Date(),
          },
        ]);
      }
    };
    init();
  }, []);

  const handleSendMessage = async (text: string) => {
    if (!text.trim() || isLoading || !chat) return;

    const userMessage: Message = {
      id: `user-${Date.now()}`,
      role: Role.USER,
      text: text,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMessage]);
    setIsLoading(true);

    const botMessageId = `bot-${Date.now()}`;
    // Add a placeholder for the bot's response
    setMessages((prev) => [
      ...prev,
      { id: botMessageId, role: Role.MODEL, text: '', timestamp: new Date() },
    ]);

    try {
      await sendMessage(chat, text, (chunk) => {
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === botMessageId ? { ...msg, text: msg.text + chunk } : msg
          )
        );
      });
    } catch (error) {
      console.error("Error sending message:", error);
      const errorText = error instanceof Error ? error.message : "An unknown error occurred.";
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === botMessageId
            ? {
                ...msg,
                text: `عفواً، واجهتني مشكلة في الرد عليك. ممكن تجرب تاني؟\n\n(الخطأ: ${errorText})`,
              }
            : msg
        )
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-gray-100 dark:bg-gray-900 text-gray-800 dark:text-gray-200">
      <Header />
      <main className="flex-1 overflow-hidden">
        <ChatInterface
          messages={messages}
          isLoading={isLoading}
          onSendMessage={handleSendMessage}
        />
      </main>
      <Footer />
    </div>
  );
}

export default App;