import React from 'react';

interface InputProps {
  label?: string;
  type?: 'text' | 'email' | 'password' | 'textarea';
  placeholder?: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  disabled?: boolean;
  className?: string;
  rows?: number;
}

export const Input: React.FC<InputProps> = ({
  label,
  type = 'text',
  placeholder,
  value,
  onChange,
  error,
  disabled = false,
  className = '',
  rows = 3,
}) => {
  const inputStyles = {
    width: '100%',
    padding: '0.75rem',
    border: `1px solid ${error ? '#FCA5A5' : '#D1D5DB'}`,
    borderRadius: '0.5rem',
    fontSize: '0.875rem',
    backgroundColor: disabled ? '#F9FAFB' : 'white',
    color: '#111827',
    transition: 'border-color 0.2s, box-shadow 0.2s',
    outline: 'none',
    cursor: disabled ? 'not-allowed' : 'text',
    fontFamily: 'inherit',
    resize: type === 'textarea' ? 'vertical' as const : 'none' as const,
    minHeight: type === 'textarea' ? '80px' : 'auto'
  };

  return (
    <div style={{ marginBottom: '1rem' }}>
      {label && (
        <label style={{
          display: 'block',
          fontSize: '0.875rem',
          fontWeight: '500',
          color: '#374151',
          marginBottom: '0.5rem'
        }}>
          {label}
        </label>
      )}
      {type === 'textarea' ? (
        <textarea
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
          rows={rows}
          style={inputStyles}
          onFocus={(e) => {
            e.target.style.borderColor = '#6B7280';
            e.target.style.boxShadow = '0 0 0 3px rgba(107, 114, 128, 0.1)';
          }}
          onBlur={(e) => {
            e.target.style.borderColor = error ? '#FCA5A5' : '#D1D5DB';
            e.target.style.boxShadow = 'none';
          }}
        />
      ) : (
        <input
          type={type}
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
          style={inputStyles}
          onFocus={(e) => {
            e.target.style.borderColor = '#6B7280';
            e.target.style.boxShadow = '0 0 0 3px rgba(107, 114, 128, 0.1)';
          }}
          onBlur={(e) => {
            e.target.style.borderColor = error ? '#FCA5A5' : '#D1D5DB';
            e.target.style.boxShadow = 'none';
          }}
        />
      )}
      {error && (
        <p style={{
          fontSize: '0.75rem',
          color: '#DC2626',
          marginTop: '0.25rem'
        }}>
          {error}
        </p>
      )}
    </div>
  );
};