import { ReactNode } from 'react';

interface FilterContainerProps {
    children: ReactNode;
    onSubmit?: (e: React.FormEvent) => void;
    className?: string;
}

export function FilterContainer({ children, onSubmit, className = '' }: FilterContainerProps) {
    return (
        <form 
            onSubmit={(e) => {
                e.preventDefault();
                onSubmit?.(e);
            }}
            className={`mb-6 grid grid-cols-1 md:grid-cols-4 gap-4 ${className}`}
        >
            {children}
        </form>
    );
}

interface SearchInputProps {
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    className?: string;
}

export function SearchInput({
    value,
    onChange,
    placeholder = 'Buscar...',
    className = '',
}: SearchInputProps) {
    return (
        <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            className={`px-3 py-2 border rounded ${className}`}
        />
    );
}

interface DateRangeProps {
    fromDate: string;
    toDate: string;
    onFromDateChange: (value: string) => void;
    onToDateChange: (value: string) => void;
    fromLabel?: string;
    toLabel?: string;
    className?: string;
}

export function DateRange({
    fromDate,
    toDate,
    onFromDateChange,
    onToDateChange,
    fromLabel = 'Desde',
    toLabel = 'Hasta',
    className = '',
}: DateRangeProps) {
    return (
        <>
            <div className={className}>
                <label htmlFor="from-date" className="block text-sm font-medium text-gray-700 mb-1">
                    {fromLabel}
                </label>
                <input
                    id="from-date"
                    type="date"
                    value={fromDate}
                    onChange={(e) => onFromDateChange(e.target.value)}
                    className="px-3 py-2 border rounded w-full"
                />
            </div>
            <div className={className}>
                <label htmlFor="to-date" className="block text-sm font-medium text-gray-700 mb-1">
                    {toLabel}
                </label>
                <input
                    id="to-date"
                    type="date"
                    value={toDate}
                    onChange={(e) => onToDateChange(e.target.value)}
                    className="px-3 py-2 border rounded w-full"
                />
            </div>
        </>
    );
}

interface FilterButtonProps {
    children?: ReactNode;
    onClick?: () => void;
    type?: 'button' | 'submit';
    variant?: 'primary' | 'secondary';
    className?: string;
}

export function FilterButton({
    children = 'Filtrar',
    onClick,
    type = 'submit',
    variant = 'primary',
    className = '',
}: FilterButtonProps) {
    const variantClasses = {
        primary: 'bg-blue-600 text-white',
        secondary: 'bg-gray-200 text-gray-800',
    };

    return (
        <div className="flex items-end">
            <button
                type={type}
                onClick={onClick}
                className={`px-4 py-2 rounded w-full ${variantClasses[variant]} ${className}`}
            >
                {children}
            </button>
        </div>
    );
}
