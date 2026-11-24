// src/components/ui/Input.tsx
import { InputHTMLAttributes, TextareaHTMLAttributes, forwardRef } from 'react';

/*INPUT */
export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, hint, id, className = '', ...props }, ref) => {
    const inputId = id ?? props.name;
    return (
      <div className="flex flex-col gap-1">
        {label && (
          <label htmlFor={inputId} className="text-sm font-medium text-gray-700">
            {label}
          </label>
        )}
        <input
          ref={ref}
          id={inputId}
          className={[
            'w-full px-4 py-2 rounded-xl border text-sm',
            'focus:outline-none focus:ring-2 focus:ring-primary-600 focus:border-primary-600',
            error
              ? 'border-danger-300 focus:ring-danger-500 focus:border-danger-500'
              : 'border-gray-300',
            className,
          ].join(' ')}
          {...props}
        />
        {hint && !error && <p className="text-xs text-gray-500">{hint}</p>}
        {error && <p className="text-xs text-danger-600">{error}</p>}
      </div>
    );
  }
);
Input.displayName = 'Input';

/* TEXTAREA*/
export interface TextareaProps
  extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, error, hint, id, className = '', ...props }, ref) => {
    const inputId = id ?? props.name;
    return (
      <div className="flex flex-col gap-1">
        {label && (
          <label htmlFor={inputId} className="text-sm font-medium text-gray-700">
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          id={inputId}
          className={[
            'w-full px-4 py-2 rounded-xl border text-sm resize-none',
            'focus:outline-none focus:ring-2 focus:ring-primary-600 focus:border-primary-600',
            error
              ? 'border-danger-300 focus:ring-danger-500 focus:border-danger-500'
              : 'border-gray-300',
            className,
          ].join(' ')}
          {...props}
        />
        {hint && !error && <p className="text-xs text-gray-500">{hint}</p>}
        {error && <p className="text-xs text-danger-600">{error}</p>}
      </div>
    );
  }
);
Textarea.displayName = 'Textarea';