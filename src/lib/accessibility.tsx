// Accessibility utilities and components

import { useState, useRef, useEffect } from 'react';

// Hook for managing focus trapping in modals
export function useFocusTrap() {
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;

        const focusableElements = container.querySelectorAll(
            'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        
        const firstElement = focusableElements[0] as HTMLElement;
        const lastElement = focusableElements[focusableElements.length - 1] as HTMLElement;

        const handleTabKey = (e: KeyboardEvent) => {
            if (e.key !== 'Tab') return;

            if (e.shiftKey) {
                if (document.activeElement === firstElement) {
                    lastElement?.focus();
                    e.preventDefault();
                }
            } else if (document.activeElement === lastElement) {
                firstElement?.focus();
                e.preventDefault();
            }
        };

        document.addEventListener('keydown', handleTabKey);
        firstElement?.focus();

        return () => {
            document.removeEventListener('keydown', handleTabKey);
        };
    }, []);

    return containerRef;
}

// Hook for screen reader announcements
export function useScreenReader() {
    const [announcement, setAnnouncement] = useState('');

    const announce = (message: string) => {
        setAnnouncement(message);
        setTimeout(() => setAnnouncement(''), 100);
    };

    return {
        announcement,
        announce,
        AnnouncementRegion: () => (
            <div
                aria-live="polite"
                aria-atomic="true"
                className="sr-only"
            >
                {announcement}
            </div>
        ),
    };
}

// Accessible skip link component
export function SkipLink({ targetId, children }: Readonly<{ targetId: string; children: React.ReactNode }>) {
    return (
        <a
            href={`#${targetId}`}
            className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 
                     bg-blue-600 text-white px-4 py-2 rounded-md z-50 
                     focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
        >
            {children}
        </a>
    );
}

// Accessible button with loading state
interface AccessibleButtonProps {
    children: React.ReactNode;
    onClick: () => void;
    disabled?: boolean;
    loading?: boolean;
    ariaLabel?: string;
    variant?: 'primary' | 'secondary' | 'danger';
    className?: string;
}

export function AccessibleButton({
    children,
    onClick,
    disabled = false,
    loading = false,
    ariaLabel,
    variant = 'primary',
    className = '',
}: Readonly<AccessibleButtonProps>) {
    const variantClasses = {
        primary: 'bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 text-white',
        secondary: 'bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-900 dark:text-white',
        danger: 'bg-red-600 hover:bg-red-700 dark:bg-red-500 dark:hover:bg-red-600 text-white',
    };

    return (
        <button
            onClick={onClick}
            disabled={disabled || loading}
            aria-label={ariaLabel}
            aria-busy={loading}
            className={`px-4 py-2 rounded-md font-medium transition-all duration-200 
                      focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-white dark:focus:ring-offset-gray-800
                      ${variantClasses[variant]}
                      ${variant === 'primary' ? 'focus:ring-blue-500' : ''}
                      ${variant === 'secondary' ? 'focus:ring-gray-500' : ''}
                      ${variant === 'danger' ? 'focus:ring-red-500' : ''}
                      ${disabled || loading ? 'opacity-50 cursor-not-allowed' : 'hover:scale-105'}
                      ${className}`}
        >
            {loading && (
                <svg
                    className="animate-spin -ml-1 mr-2 h-4 w-4 inline"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                >
                    <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                    ></circle>
                    <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                </svg>
            )}
            {children}
        </button>
    );
}

// Accessible form field wrapper
interface FormFieldProps {
    label: string;
    children: React.ReactNode;
    error?: string;
    required?: boolean;
    description?: string;
    id: string;
}

export function FormField({
    label,
    children,
    error,
    required = false,
    description,
    id,
}: Readonly<FormFieldProps>) {
    const descriptionId = description ? `${id}-description` : undefined;
    const errorId = error ? `${id}-error` : undefined;

    return (
        <div className="space-y-1">
            <label 
                htmlFor={id}
                className="block text-sm font-medium text-gray-700 dark:text-gray-300"
            >
                {label}
                {required && <span className="text-red-500 ml-1" aria-label="requerido">*</span>}
            </label>
            
            {description && (
                <p id={descriptionId} className="text-sm text-gray-500 dark:text-gray-400">
                    {description}
                </p>
            )}
            
            <div
                {...(descriptionId && { 'aria-describedby': [descriptionId, errorId].filter(Boolean).join(' ') })}
            >
                {children}
            </div>
            
            {error && (
                <p id={errorId} className="text-sm text-red-600 dark:text-red-400" role="alert">
                    {error}
                </p>
            )}
        </div>
    );
}

// Accessible input component
interface AccessibleInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    error?: boolean;
}

export function AccessibleInput({ error, className = '', ...props }: Readonly<AccessibleInputProps>) {
    return (
        <input
            {...props}
            className={`block w-full px-3 py-2 border rounded-md shadow-sm 
                      focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500
                      dark:focus:ring-offset-gray-800
                      ${error 
                        ? 'border-red-300 dark:border-red-600 bg-red-50 dark:bg-red-900/20' 
                        : 'border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700'
                      }
                      text-gray-900 dark:text-white
                      placeholder-gray-500 dark:placeholder-gray-400
                      transition-colors duration-200
                      ${className}`}
            aria-invalid={error}
        />
    );
}

// Toast notification component for user feedback
interface ToastProps {
    message: string;
    type: 'success' | 'error' | 'warning' | 'info';
    onDismiss: () => void;
}

export function Toast({ message, type, onDismiss }: Readonly<ToastProps>) {
    const typeClasses = {
        success: 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800 text-green-800 dark:text-green-200',
        error: 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800 text-red-800 dark:text-red-200',
        warning: 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800 text-yellow-800 dark:text-yellow-200',
        info: 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800 text-blue-800 dark:text-blue-200',
    };

    // Placeholder for icons: replaced emojis with empty string until an icon library is added
    const typeIcons = {
        success: '',
        error: '',
        warning: '',
        info: '',
    };

    useEffect(() => {
        const timer = setTimeout(onDismiss, 5000);
        return () => clearTimeout(timer);
    }, [onDismiss]);

    return (
        <div
            role="alert"
            aria-live="polite"
            className={`fixed top-4 right-4 max-w-sm w-full border-l-4 p-4 rounded-md shadow-lg z-50 animate-slide-in
                      ${typeClasses[type]}`}
        >
            <div className="flex">
                {typeIcons[type] && (
                    <div className="flex-shrink-0">
                        <span className="text-lg" aria-hidden="true">
                            {typeIcons[type]}
                        </span>
                    </div>
                )}
                <div className="ml-3 flex-1">
                    <p className="text-sm font-medium">{message}</p>
                </div>
                <div className="ml-auto pl-3">
                    <button
                        onClick={onDismiss}
                        className="inline-flex rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                        aria-label="Cerrar notificación"
                    >
                        <span className="text-xl" aria-hidden="true">×</span>
                    </button>
                </div>
            </div>
        </div>
    );
}
