import React from 'react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700">
      <div className="container mx-auto px-4 py-6">
        <p className="text-center text-sm text-gray-600 dark:text-gray-400">
          Advanced Tic-Tac-Toe with AI & Multiplayer | Built with React, TypeScript & WebSockets
        </p>
      </div>
    </footer>
  );
};
