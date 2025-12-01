import React from 'react';

/**
 * Основной layout приложения
 * Простая обёртка для применения общих стилей
 */
export function MainLayout({ children }) {
  return (
    <div className="h-screen bg-gray-950 flex flex-col text-white overflow-hidden">
      {children}
    </div>
  );
}