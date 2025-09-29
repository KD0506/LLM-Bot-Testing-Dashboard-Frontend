import React from 'react';

interface HeaderButtonProps {
    onClick: () => void;
    children: React.ReactNode;
    ariaLabel?: string;
    variant?: 'primary' | 'secondary';
    className?: string;
}

const HeaderButton: React.FC<HeaderButtonProps> = ({
    onClick,
    children,
    ariaLabel,
    variant = 'secondary',
    className = ''
}) => {
    const baseClasses = "flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors font-medium";
    
    const variantClasses = {
        primary: "bg-blue-600 text-white hover:bg-blue-700",
        secondary: "text-gray-600 hover:text-gray-800 hover:bg-gray-50"
    };

    const combinedClasses = `${baseClasses} ${variantClasses[variant]} ${className}`;

    return (
        <button
            onClick={onClick}
            className={combinedClasses}
            aria-label={ariaLabel}
        >
            {children}
        </button>
    );
};

export default HeaderButton; 