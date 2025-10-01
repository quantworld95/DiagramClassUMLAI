import React from 'react';

interface ButtonProps {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  onClick,
  disabled = false,
  className = '',
}) => {
  const getVariantStyles = () => {
    switch (variant) {
      case 'primary':
        return {
          backgroundColor: '#111827',
          color: 'white',
          border: 'none'
        };
      case 'secondary':
        return {
          backgroundColor: '#F3F4F6',
          color: '#111827',
          border: 'none'
        };
      case 'outline':
        return {
          backgroundColor: 'transparent',
          color: '#374151',
          border: '1px solid #D1D5DB'
        };
      default:
        return {
          backgroundColor: '#111827',
          color: 'white',
          border: 'none'
        };
    }
  };

  const getSizeStyles = () => {
    switch (size) {
      case 'sm':
        return { padding: '0.375rem 0.75rem', fontSize: '0.875rem' };
      case 'md':
        return { padding: '0.5rem 1rem', fontSize: '1rem' };
      case 'lg':
        return { padding: '0.75rem 1.5rem', fontSize: '1.125rem' };
      default:
        return { padding: '0.5rem 1rem', fontSize: '1rem' };
    }
  };

  const baseStyles = {
    fontWeight: '500',
    borderRadius: '0.5rem',
    transition: 'all 0.2s',
    outline: 'none',
    cursor: disabled ? 'not-allowed' : 'pointer',
    opacity: disabled ? 0.5 : 1,
    ...getVariantStyles(),
    ...getSizeStyles()
  };

  return (
    <button
      style={baseStyles}
      onClick={onClick}
      disabled={disabled}
      onMouseEnter={(e) => {
        if (!disabled) {
          if (variant === 'primary') {
            e.currentTarget.style.backgroundColor = '#374151';
          } else if (variant === 'secondary') {
            e.currentTarget.style.backgroundColor = '#E5E7EB';
          } else if (variant === 'outline') {
            e.currentTarget.style.backgroundColor = '#F9FAFB';
          }
        }
      }}
      onMouseLeave={(e) => {
        if (!disabled) {
          if (variant === 'primary') {
            e.currentTarget.style.backgroundColor = '#111827';
          } else if (variant === 'secondary') {
            e.currentTarget.style.backgroundColor = '#F3F4F6';
          } else if (variant === 'outline') {
            e.currentTarget.style.backgroundColor = 'transparent';
          }
        }
      }}
    >
      {children}
    </button>
  );
};