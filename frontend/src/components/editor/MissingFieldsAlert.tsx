import React from 'react';
import { AlertCircle, AlertTriangle, CheckCircle2 } from 'lucide-react';

interface Suggestion {
  field: string;
  severity: 'WARNING' | 'INFO';
  message: string;
  suggestedValue?: string;
}

interface MissingFieldsAlertProps {
  suggestions: Suggestion[];
  onApplySuggestion?: (field: string, value: string) => void;
}

export const MissingFieldsAlert: React.FC<MissingFieldsAlertProps> = ({
  suggestions,
  onApplySuggestion
}) => {
  if (suggestions.length === 0) {
    return (
      <div className="flex items-center space-x-2 p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-emerald-800 text-xs font-medium">
        <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
        <span>All essential official order fields have been validated and are ready for submission.</span>
      </div>
    );
  }

  return (
    <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg space-y-2 text-xs">
      <div className="flex items-center space-x-2 text-amber-900 font-bold">
        <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0" />
        <span>AI Field Validation Notice ({suggestions.length} recommendations):</span>
      </div>
      <ul className="space-y-1.5 pl-6 list-disc text-amber-800">
        {suggestions.map((sug, i) => (
          <li key={i} className="leading-tight">
            <span className="font-semibold capitalize">{sug.field}: </span>
            <span>{sug.message}</span>
            {sug.suggestedValue && onApplySuggestion && (
              <button
                type="button"
                onClick={() => onApplySuggestion(sug.field, sug.suggestedValue!)}
                className="ml-2 underline text-gov-800 font-medium hover:text-gov-900"
              >
                Apply suggestion
              </button>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
};
