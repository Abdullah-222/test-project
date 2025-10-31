// components/Dropdown.tsx
import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';

interface DropdownOption {
  label: string;
  value: string;
}

interface DropdownProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  options: DropdownOption[];
  inputSize?: 'sm' | 'md' | 'lg';
  icon?: React.ReactNode;
  label?: string;
  minWidth?: string;
  error?: string | undefined;
  marginBottom?: string | null;
  placeholder?: string | null;
}

const Dropdown: React.FC<DropdownProps> = ({
  options,
  value,
  onChange,
  inputSize = 'md',
  disabled = false,
  icon,
  label,
  className = '',
  minWidth = '300px',
  error,
  marginBottom,
  name,
  placeholder,
  ...rest
}) => {
  const [focused, setFocused] = useState(false);

  const inputHeightClass = 
    inputSize === 'sm' ? 'h-10' : 
    inputSize === 'lg' ? 'h-14' : 
    'h-12';

  const combinedStyles = [
    'w-full',
    inputHeightClass,
    'bg-gray-100',
    'text-gray-800',
    'rounded-full',
    'focus:outline-none',
    'focus:ring-2',
    'focus:ring-blue-400',
    'transition',
    'appearance-none',
    icon ? 'pl-12 pr-10' : 'pl-4 pr-10',
    'border',
    'border-gray-300',
    'shadow-sm',
    focused ? 'ring-2 ring-blue-400' : '',
  ].join(' ');

  return (
    <div className="flex flex-col" style={{ minWidth }}>
      {label && (
        <p className="mb-2 text-md text-[#181819] font-medium">{label}</p>
      )}

      <div className="relative">
        {/* Dropdown wrapper - select and icons only */}
        <div className="relative">
          {icon && (
            <div className="absolute top-0 bottom-0 left-0 flex items-center pl-4 text-lg text-blue-500 pointer-events-none">
              {icon}
            </div>
          )}

          <select
            id={label}
            name={name}
            value={value}
            onChange={onChange}
            disabled={disabled}
            className={combinedStyles}
            style={{ minWidth }}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            {...rest}
          >
            {placeholder && (
              <option value="" disabled>
                {placeholder}
              </option>
            )}
            {options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>

          <div className="absolute top-0 bottom-0 right-0 flex items-center pr-3 pointer-events-none">
            <ChevronDown size={20} className="text-gray-400" />
          </div>
        </div>
        
        {/* Error message outside the select+icon container */}
        {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
      </div>

      {/* Space after the entire dropdown component */}
      <div className={`mb-${marginBottom || '4'}`}></div>
    </div>
  );
};

export default Dropdown;