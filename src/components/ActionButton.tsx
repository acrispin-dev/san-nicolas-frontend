import { ReactNode } from 'react';

interface ActionButtonProps {
    children: ReactNode;
    onClick: () => void;
    variant?: 'default' | 'primary' | 'danger' | 'success' | 'warning';
    size?: 'sm' | 'md' | 'lg';
    disabled?: boolean;
    className?: string;
}

export function ActionButton({
    children,
    onClick,
    variant = 'default',
    size = 'md',
    disabled = false,
    className = '',
}: Readonly<ActionButtonProps>) {
    const variantClasses = {
        default: 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700',
        primary: 'text-indigo-600 dark:text-indigo-400 hover:text-indigo-900 dark:hover:text-indigo-300',
        danger: 'text-red-600 dark:text-red-400 hover:text-red-900 dark:hover:text-red-300',
        success: 'text-green-600 dark:text-green-400 hover:text-green-900 dark:hover:text-green-300',
        warning: 'text-yellow-600 dark:text-yellow-400 hover:text-yellow-900 dark:hover:text-yellow-300',
    };

    const sizeClasses = {
        sm: 'text-xs px-2 py-1',
        md: 'text-sm px-3 py-1.5',
        lg: 'text-base px-4 py-2',
    };

    return (
        <button
            onClick={onClick}
            disabled={disabled}
            className={`font-medium rounded-md transition-all duration-200 
                      ${variantClasses[variant]} ${sizeClasses[size]} ${className} ${
                disabled ? 'opacity-50 cursor-not-allowed' : 'hover:scale-105'
            }`}
        >
            {children}
        </button>
    );
}

export function EditButton({ onClick, disabled }: Readonly<{ onClick: () => void; disabled?: boolean }>) {
    return (
        <ActionButton onClick={onClick} variant="primary" disabled={disabled}>
            Editar
        </ActionButton>
    );
}

export function DeleteButton({ onClick, disabled }: Readonly<{ onClick: () => void; disabled?: boolean }>) {
    return (
        <ActionButton onClick={onClick} variant="danger" disabled={disabled}>
            Eliminar
        </ActionButton>
    );
}

export function ViewButton({ onClick, disabled }: Readonly<{ onClick: () => void; disabled?: boolean }>) {
    return (
        <ActionButton onClick={onClick} variant="default" disabled={disabled}>
            Ver
        </ActionButton>
    );
}

interface ActionGroupProps {
    children: ReactNode;
    className?: string;
}

export function ActionGroup({ children, className = '' }: Readonly<ActionGroupProps>) {
    return <div className={`flex gap-3 items-center ${className}`}>{children}</div>;
}
