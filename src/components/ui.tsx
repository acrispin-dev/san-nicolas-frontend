import React from 'react';

// Button variants and types
type ButtonVariant = 'primary' | 'secondary' | 'success' | 'danger' | 'warning' | 'outline' | 'ghost' | 'gradient';
type ButtonSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: ButtonVariant;
    size?: ButtonSize;
    loading?: boolean;
    icon?: React.ReactNode;
    iconPosition?: 'left' | 'right';
    fullWidth?: boolean;
}

const buttonVariants: Record<ButtonVariant, string> = {
    primary: 'bg-blue-600 hover:bg-blue-700 text-white shadow-lg hover:shadow-xl border-0 focus:ring-blue-500',
    secondary: 'bg-gray-600 hover:bg-gray-700 text-white shadow-lg hover:shadow-xl border-0 focus:ring-gray-500',
    success: 'bg-green-600 hover:bg-green-700 text-white shadow-lg hover:shadow-xl border-0 focus:ring-green-500',
    danger: 'bg-red-600 hover:bg-red-700 text-white shadow-lg hover:shadow-xl border-0 focus:ring-red-500',
    warning: 'bg-yellow-600 hover:bg-yellow-700 text-white shadow-lg hover:shadow-xl border-0 focus:ring-yellow-500',
    outline: 'border-2 border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300 focus:ring-gray-500',
    ghost: 'hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300 border-0 focus:ring-gray-500',
    gradient: 'bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white shadow-lg hover:shadow-xl border-0 focus:ring-blue-500'
};

const buttonSizes: Record<ButtonSize, string> = {
    xs: 'px-2 py-1 text-xs',
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-sm',
    lg: 'px-6 py-3 text-base',
    xl: 'px-8 py-4 text-lg'
};

export function Button({ 
    variant = 'primary', 
    size = 'md', 
    loading = false, 
    icon,
    iconPosition = 'left',
    fullWidth = false,
    children, 
    className = '', 
    disabled,
    ...props 
}: Readonly<ButtonProps>) {
    const baseClasses = 'inline-flex items-center justify-center font-semibold rounded-xl transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 dark:focus:ring-offset-gray-900 disabled:opacity-50 disabled:cursor-not-allowed transform hover:-translate-y-0.5 active:translate-y-0';
    const variantClasses = buttonVariants[variant];
    const sizeClasses = buttonSizes[size];
    const widthClasses = fullWidth ? 'w-full' : '';
    
    return (
        <button 
            {...props} 
            disabled={disabled || loading}
            className={`${baseClasses} ${variantClasses} ${sizeClasses} ${widthClasses} ${className}`}
        >
            {loading ? (
                <>
                    <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin mr-2" />
                    Cargando...
                </>
            ) : (
                <>
                    {icon && iconPosition === 'left' && <span className="mr-2">{icon}</span>}
                    {children}
                    {icon && iconPosition === 'right' && <span className="ml-2">{icon}</span>}
                </>
            )}
        </button>
    );
}

// Enhanced Input component
interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label?: string;
    error?: string;
    helperText?: string;
    leftIcon?: React.ReactNode;
    rightIcon?: React.ReactNode;
    variant?: 'default' | 'filled' | 'glass';
}

const inputVariants = {
    default: 'bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600',
    filled: 'bg-gray-100 dark:bg-gray-700 border border-transparent',
    glass: 'bg-white/50 dark:bg-gray-800/50 border border-white/20 dark:border-white/10 backdrop-blur-sm'
};

export function Input({ 
    label, 
    error, 
    helperText, 
    leftIcon, 
    rightIcon, 
    variant = 'default',
    className = '', 
    ...props 
}: Readonly<InputProps>) {
    const baseClasses = 'w-full rounded-xl px-4 py-3 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200';
    const variantClasses = inputVariants[variant];
    const errorClasses = error ? 'border-red-500 focus:ring-red-500' : '';
    const leftPadding = leftIcon ? 'pl-11' : 'pl-4';
    const rightPadding = rightIcon ? 'pr-11' : 'pr-4';
    
    return (
        <div className="space-y-2">
            {label && (
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                    {label}
                </label>
            )}
            <div className="relative">
                {leftIcon && (
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                        {leftIcon}
                    </div>
                )}
                <input 
                    {...props} 
                    className={`${baseClasses} ${variantClasses} ${errorClasses} ${leftPadding} ${rightPadding} ${className}`}
                />
                {rightIcon && (
                    <div className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400">
                        {rightIcon}
                    </div>
                )}
            </div>
            {error && (
                <p className="text-sm text-red-600 dark:text-red-400 flex items-center">
                    <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                    {error}
                </p>
            )}
            {helperText && !error && (
                <p className="text-sm text-gray-500 dark:text-gray-400">{helperText}</p>
            )}
        </div>
    );
}

// Enhanced Card component
interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
    title?: string;
    subtitle?: string;
    variant?: 'default' | 'glass' | 'elevated' | 'bordered';
    padding?: 'none' | 'sm' | 'md' | 'lg';
    hover?: boolean;
}

const cardVariants = {
    default: 'bg-white dark:bg-gray-800 shadow-lg',
    glass: 'glass shadow-2xl',
    elevated: 'bg-white dark:bg-gray-800 shadow-2xl',
    bordered: 'bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700'
};

const cardPadding = {
    none: '',
    sm: 'p-4',
    md: 'p-6',
    lg: 'p-8'
};

export function Card({ 
    title, 
    subtitle, 
    variant = 'default',
    padding = 'md',
    hover = false,
    children, 
    className = '', 
    ...props 
}: Readonly<CardProps>) {
    const baseClasses = 'rounded-2xl transition-all duration-300';
    const variantClasses = cardVariants[variant];
    const paddingClasses = cardPadding[padding];
    const hoverClasses = hover ? 'card-hover cursor-pointer' : '';
    
    return (
        <div 
            {...props} 
            className={`${baseClasses} ${variantClasses} ${hoverClasses} ${className}`}
        >
            {(title || subtitle) && (
                <div className={`border-b border-gray-200 dark:border-gray-700 ${padding === 'none' ? 'p-6 pb-4' : 'pb-4 mb-4'}`}>
                    {title && <h3 className="text-xl font-semibold text-gray-900 dark:text-white">{title}</h3>}
                    {subtitle && <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{subtitle}</p>}
                </div>
            )}
            <div className={paddingClasses}>
                {children}
            </div>
        </div>
    );
}

// Enhanced Modal component
interface ModalProps {
    isOpen: boolean;
    onClose: () => void;
    title?: string;
    children: React.ReactNode;
    size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'full';
    variant?: 'default' | 'glass';
}

const modalSizes = {
    xs: 'max-w-xs',
    sm: 'max-w-md',
    md: 'max-w-lg',
    lg: 'max-w-2xl',
    xl: 'max-w-4xl',
    '2xl': 'max-w-6xl',
    full: 'max-w-full mx-4'
};

export function Modal({ isOpen, onClose, title, children, size = 'md', variant = 'default' }: Readonly<ModalProps>) {
    if (!isOpen) return null;

    const modalVariant = variant === 'glass' ? 'glass' : 'bg-white dark:bg-gray-800';

    return (
        <div className="fixed inset-0 z-50 overflow-y-auto animate-fade-in">
            {/* Overlay - Lower z-index */}
            <div 
                className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity z-40"
                onClick={onClose}
                aria-hidden="true"
            />
            
            {/* Modal Container - Higher z-index */}
            <div className="relative z-50 flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
                {/* Modal */}
                <div className={`inline-block w-full ${modalSizes[size]} p-0 my-8 overflow-hidden text-left align-middle transition-all transform ${modalVariant} shadow-2xl rounded-2xl animate-scale-in relative z-50`}>
                    {title && (
                        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
                            <h3 className="text-xl font-semibold text-gray-900 dark:text-white">{title}</h3>
                            <button
                                onClick={onClose}
                                className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors duration-200"
                                aria-label="Cerrar modal"
                            >
                                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                                </svg>
                            </button>
                        </div>
                    )}
                    <div className="p-6">
                        {children}
                    </div>
                </div>
            </div>
        </div>
    );
}

// Enhanced Loading Spinner
export function LoadingSpinner({ size = 'md', className = '' }: Readonly<{ size?: 'sm' | 'md' | 'lg'; className?: string }>) {
    const sizeClasses = {
        sm: 'w-4 h-4',
        md: 'w-6 h-6',
        lg: 'w-8 h-8'
    };

    return (
        <div className={`${sizeClasses[size]} animate-spin rounded-full border-2 border-blue-200 dark:border-blue-800 border-t-blue-600 dark:border-t-blue-400 ${className}`} />
    );
}

// Enhanced Alert component
interface AlertProps {
    type?: 'info' | 'success' | 'warning' | 'error';
    title?: string;
    children: React.ReactNode;
    onClose?: () => void;
    variant?: 'default' | 'filled' | 'outlined';
}

const alertStyles = {
    info: {
        default: 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800 text-blue-800 dark:text-blue-200',
        filled: 'bg-blue-600 text-white',
        outlined: 'border-2 border-blue-600 text-blue-600 dark:text-blue-400'
    },
    success: {
        default: 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800 text-green-800 dark:text-green-200',
        filled: 'bg-green-600 text-white',
        outlined: 'border-2 border-green-600 text-green-600 dark:text-green-400'
    },
    warning: {
        default: 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800 text-yellow-800 dark:text-yellow-200',
        filled: 'bg-yellow-600 text-white',
        outlined: 'border-2 border-yellow-600 text-yellow-600 dark:text-yellow-400'
    },
    error: {
        default: 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800 text-red-800 dark:text-red-200',
        filled: 'bg-red-600 text-white',
        outlined: 'border-2 border-red-600 text-red-600 dark:text-red-400'
    }
};

const alertIcons = {
    info: (
        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
        </svg>
    ),
    success: (
        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
        </svg>
    ),
    warning: (
        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
        </svg>
    ),
    error: (
        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
        </svg>
    )
};

export function Alert({ type = 'info', title, children, onClose, variant = 'default' }: Readonly<AlertProps>) {
    const styles = alertStyles[type][variant];
    const icon = alertIcons[type];

    return (
        <div className={`p-4 border rounded-xl animate-slide-in ${styles}`}>
            <div className="flex">
                <div className="flex-shrink-0">
                    {icon}
                </div>
                <div className="ml-3 flex-1">
                    {title && <h4 className="font-semibold mb-1">{title}</h4>}
                    <div className="text-sm">{children}</div>
                </div>
                {onClose && (
                    <div className="ml-4">
                        <button 
                            onClick={onClose} 
                            className="text-current opacity-70 hover:opacity-100 p-1 rounded transition-opacity duration-200"
                        >
                            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                            </svg>
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}

// Badge component
interface BadgeProps {
    children: React.ReactNode;
    variant?: 'default' | 'primary' | 'success' | 'warning' | 'danger' | 'secondary';
    size?: 'sm' | 'md' | 'lg';
    className?: string;
}

const badgeVariants = {
    default: 'bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-200',
    primary: 'bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200',
    success: 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200',
    warning: 'bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200',
    danger: 'bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200',
    secondary: 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200'
};

const badgeSizes = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-3 py-1 text-sm',
    lg: 'px-4 py-1.5 text-base'
};

export function Badge({ children, variant = 'default', size = 'md', className = '' }: Readonly<BadgeProps>) {
    const baseClasses = 'inline-flex items-center font-medium rounded-full';
    const variantClasses = badgeVariants[variant];
    const sizeClasses = badgeSizes[size];

    return (
        <span className={`${baseClasses} ${variantClasses} ${sizeClasses} ${className}`}>
            {children}
        </span>
    );
}

// Avatar component
interface AvatarProps {
    src?: string;
    alt?: string;
    size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
    fallback?: string;
    className?: string;
}

const avatarSizes = {
    xs: 'w-6 h-6 text-xs',
    sm: 'w-8 h-8 text-sm',
    md: 'w-10 h-10 text-base',
    lg: 'w-12 h-12 text-lg',
    xl: 'w-16 h-16 text-xl'
};

export function Avatar({ src, alt, size = 'md', fallback, className = '' }: Readonly<AvatarProps>) {
    const sizeClasses = avatarSizes[size];
    
    if (src) {
        return (
            <img 
                src={src} 
                alt={alt} 
                className={`${sizeClasses} rounded-full object-cover border-2 border-white dark:border-gray-700 shadow-lg ${className}`}
            />
        );
    }

    return (
        <div className={`${sizeClasses} rounded-full bg-blue-600 flex items-center justify-center text-white font-semibold shadow-lg ${className}`}>
            {fallback}
        </div>
    );
}