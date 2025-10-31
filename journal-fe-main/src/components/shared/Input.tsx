// components/Input.tsx
import React, { useEffect, useRef, useState } from 'react';
import { Calendar } from 'lucide-react';

interface InputProps
    extends React.InputHTMLAttributes<HTMLInputElement | HTMLSelectElement> {
    inputSize?: 'sm' | 'md' | 'lg';
    icon?: React.ReactNode;
    label?: string;
    minWidth?: string;
    sublabel?: string;
    error?: string | undefined;
    marginBottom?: string | null;
    iconPlacement?: string | null;
    maxLength?: number;
    autofill?: boolean;
}

const Input: React.FC<InputProps> = ({
    type = 'text',
    placeholder,
    value,
    onChange,
    inputSize = 'md',
    disabled = false,
    icon,
    label,
    className = '',
    minWidth = '300px',
    sublabel,
    error,
    marginBottom,
    iconPlacement = 'left',
    maxLength,
    autofill = true,
    name,
    ...rest
}) => {
    const inputRef = useRef<HTMLInputElement | null>(null);
    const dateInputRef = useRef<HTMLInputElement | null>(null);
    const [randomId] = useState(() => `_${Math.random().toString(36).substring(2, 11)}`);

    const inputHeightClass = 
        inputSize === 'sm' ? 'h-10' : 
        inputSize === 'lg' ? 'h-14' : 
        'h-12';

    const combinedStyles = [
        'w-full',
        inputHeightClass,
        'bg-gray-100',
        'placeholder:text-gray-500',
        'text-gray-800',
        'rounded-full',
        'focus:outline-none',
        'focus:ring-2',
        'focus:ring-blue-400',
        'transition',
        icon && iconPlacement === 'left' ? 'pl-12 pr-4' :
            icon && iconPlacement === 'right' ? 'pl-4 pr-12' :
                'px-4'
    ].join(' ');

    const handleDateIconClick = () => {
        if (dateInputRef.current && !disabled) {
            dateInputRef.current.showPicker();
        }
    };

    useEffect(() => {
        if (!autofill && inputRef.current) {
            const originalValue = inputRef.current.value;

            setTimeout(() => {
                if (inputRef.current && inputRef.current.value !== originalValue && !value) {
                    inputRef.current.value = '';
                    const event = new Event('input', { bubbles: true });
                    inputRef.current.dispatchEvent(event);
                }
            }, 100);
        }
    }, [autofill, value]);

    const inputName = !autofill ? `${name || 'input'}_${randomId}` : name;
    const today = new Date().toISOString().split('T')[0];

    const autofillAttributes = !autofill
        ? {
            autoComplete: 'new-password',
            autoCorrect: 'off',
            autoCapitalize: 'off',
            spellCheck: false,
            'data-form-type': 'other',
            'data-lpignore': true,
        }
        : {};

    return (
        <div className="flex flex-col" style={{ minWidth }}>
            {label && (
                <p className="mb-2 text-md text-[#181819] font-medium">
                    {label}
                    <span className="text-[0.5rem] ml-12">{sublabel}</span>
                </p>
            )}

            <div className="relative">
                {/* Input wrapper - input and icons only */}
                <div className="relative">
                    {icon && type !== 'date' && (
                        <div
                            className={`absolute top-0 bottom-0 ${
                                iconPlacement === 'right' ? 'right-2' : 'left-0'
                            } flex items-center pl-4 text-lg text-blue-500 pointer-events-none`}
                        >
                            {icon}
                        </div>
                    )}

                    {!autofill && type === 'password' && (
                        <>
                            <input
                                type="password"
                                tabIndex={-1}
                                style={{ display: 'none' }}
                                name={`hidden_${inputName}`}
                                autoComplete="new-password"
                            />
                            <input
                                type="text"
                                style={{ display: 'none' }}
                                tabIndex={-1}
                                name={`hidden_text_${inputName}`}
                                autoComplete="off"
                            />
                        </>
                    )}

                    <input
                        type={type}
                        maxLength={maxLength}
                        id={label}
                        ref={type === 'date' ? dateInputRef : inputRef}
                        placeholder={placeholder}
                        value={value}
                        onChange={onChange}
                        className={`${type === 'checkbox' ? 'circle-checkbox' : combinedStyles
                            } ${icon && iconPlacement === 'left' && type !== 'date' ? 'pl-12' : ''
                            } border border-gray-300 shadow-sm placeholder:font-medium placeholder:text-gray-400 ${type === 'date' ? 'date-input-no-default-icon' : ''
                            }`}
                        disabled={disabled}
                        style={{ minWidth }}
                        min={type === 'date' ? today : undefined}
                        name={inputName}
                        {...autofillAttributes}
                        {...rest}
                    />

                    {type === 'date' && (
                        <div
                            className="absolute top-0 bottom-0 right-3 flex items-center pr-2 cursor-pointer text-gray-600 hover:text-black"
                            onClick={handleDateIconClick}
                        >
                            <Calendar size={20} strokeWidth={1.8} />
                        </div>
                    )}
                </div>
                
                {/* Error message outside the input+icon container */}
                {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
            </div>

            {/* Space after the entire input component */}
            <div className={`mb-${marginBottom || '4'}`}></div>

            <style>{`
        .date-input-no-default-icon::-webkit-calendar-picker-indicator {
          opacity: 0;
          width: 0;
          -webkit-appearance: none;
          display: none;
        }

        .date-input-no-default-icon::-webkit-clear-button,
        .date-input-no-default-icon::-webkit-inner-spin-button {
          display: none;
        }
        input:-webkit-autofill,
        input:-webkit-autofill:hover,
        input:-webkit-autofill:focus,
        textarea:-webkit-autofill,
        textarea:-webkit-autofill:hover,
        textarea:-webkit-autofill:focus {
          -webkit-box-shadow: 0 0 0px 1000px #f3f4f6 inset !important;
          box-shadow: 0 0 0px 1000px #f3f4f6 inset !important;
          -webkit-text-fill-color: #1f2937 !important;
        }
      `}</style>
        </div>
    );
};

export default Input;