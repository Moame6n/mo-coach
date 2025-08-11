
import React from 'react';
import { BotIcon } from './Icons';

const Header: React.FC = () => {
  return (
    <header className="bg-white dark:bg-gray-800 shadow-md p-4 flex items-center justify-center sm:justify-start">
       <div className="flex items-center gap-3">
        <div className="bg-blue-500 p-2 rounded-full">
            <BotIcon className="w-6 h-6 text-white" />
        </div>
        <div>
            <h1 className="text-xl font-bold text-gray-800 dark:text-white">Mo teach</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">Your Friendly AI English Tutor</p>
        </div>
       </div>
    </header>
  );
};

export default Header;