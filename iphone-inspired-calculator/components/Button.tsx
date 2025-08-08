
import React from 'react';
import type { ButtonVariant } from '../types';

interface ButtonProps {
    label: string;
    variant: ButtonVariant;
    onClick: () => void;
    className?: string;
    isActive?: boolean;
}

const Button: React.FC<ButtonProps> = ({ label, variant, onClick, className, isActive }) => {
    const baseClasses = 'flex items-center justify-center rounded-full text-3xl md:text-4xl font-light focus:outline-none transition-all duration-150 aspect-square';

    const variantClasses = {
        operator: 'bg-orange-500 text-white',
        number: 'bg-zinc-800 text-white hover:bg-zinc-700',
        special: 'bg-zinc-500 text-black hover:bg-zinc-400'
    };

    const activeOperatorClasses = 'bg-white text-orange-500';

    const getVariantClass = () => {
        if (variant === 'operator' && isActive) {
            return activeOperatorClasses;
        }
        return variantClasses[variant];
    };
    
    // Using a separate active state for non-operator buttons for better feedback
    const activeClasses = 'brightness-125';

    return (
        <button
            onClick={onClick}
            className={`${baseClasses} ${getVariantClass()} ${className || ''} ${variant !== 'operator' ? `active:${activeClasses}` : ''}`}
        >
            {label}
        </button>
    );
};

export default Button;
