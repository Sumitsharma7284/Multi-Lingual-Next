import React from 'react';

export const LoadingSpinner: React.FC<{ message?: string }> = ({ message = 'Loading official records...' }) => {
  return (
    <div className="flex flex-col items-center justify-center p-8 space-y-3">
      <div className="w-8 h-8 border-4 border-gov-200 border-t-gov-800 rounded-full animate-spin"></div>
      <p className="text-xs text-slate-500 font-medium">{message}</p>
    </div>
  );
};
