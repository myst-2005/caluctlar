
import React, { useState, useCallback } from 'react';
import Button from './components/Button';
import type { ButtonVariant } from './types';

// Display Component
const Display: React.FC<{ value: string; error: boolean }> = ({ value, error }) => {
    const getDisplayFontSize = () => {
        const len = value.length;
        if (len > 14) return 'text-4xl';
        if (len > 11) return 'text-5xl';
        if (len > 8) return 'text-6xl';
        if (len > 6) return 'text-7xl';
        return 'text-8xl';
    };

    const formatDisplay = (val: string) => {
        if (error) return 'Error';
        
        const MAX_DISPLAY_LENGTH = 9;

        if (val.length > MAX_DISPLAY_LENGTH) {
            const num = parseFloat(val);
            if (Math.abs(num) > 999999999 || (Math.abs(num) < 0.0000001 && num !== 0)) {
                return num.toExponential(MAX_DISPLAY_LENGTH - 5);
            }
        }
        
        const [integerPart, decimalPart] = val.split('.');
        if (integerPart.length > MAX_DISPLAY_LENGTH * 2) { // Use BigInt for very large integers
             try {
                const formattedInteger = BigInt(integerPart).toLocaleString('en-US');
                return decimalPart !== undefined ? `${formattedInteger}.${decimalPart}` : formattedInteger;
             } catch(e) {
                return 'Error';
             }
        }

        const formattedInteger = parseFloat(integerPart).toLocaleString('en-US');
        return decimalPart !== undefined ? `${formattedInteger}.${decimalPart}` : formattedInteger;
    };

    return (
        <div className="h-40 flex items-end justify-end p-4 mb-4">
            <h1 className={`text-white font-light transition-all duration-200 break-all text-right ${getDisplayFontSize()}`}>
                {formatDisplay(value)}
            </h1>
        </div>
    );
};


const App: React.FC = () => {
    const [displayValue, setDisplayValue] = useState<string>('0');
    const [firstOperand, setFirstOperand] = useState<number | null>(null);
    const [operator, setOperator] = useState<string | null>(null);
    const [waitingForSecondOperand, setWaitingForSecondOperand] = useState<boolean>(false);
    const [error, setError] = useState<boolean>(false);

    const clearAll = useCallback(() => {
        setDisplayValue('0');
        setFirstOperand(null);
        setOperator(null);
        setWaitingForSecondOperand(false);
        setError(false);
    }, []);

    const handleClearClick = useCallback(() => {
        if (error) {
            clearAll();
            return;
        }
        const isAllClear = displayValue === '0' || waitingForSecondOperand;
        if (isAllClear) {
            clearAll();
        } else {
            setDisplayValue('0');
        }
    }, [displayValue, waitingForSecondOperand, error, clearAll]);

    const getClearButtonLabel = () => {
        if (error) return 'AC';
        const isAllClear = displayValue === '0' || (firstOperand !== null && waitingForSecondOperand);
        return isAllClear ? 'AC' : 'C';
    };

    const inputDigit = useCallback((digit: string) => {
        if (error) return;
        if (displayValue.replace(/[-.]/g, '').length >= 9 && !waitingForSecondOperand) return;

        if (waitingForSecondOperand) {
            setDisplayValue(digit);
            setWaitingForSecondOperand(false);
        } else {
            setDisplayValue(displayValue === '0' ? digit : displayValue + digit);
        }
    }, [displayValue, waitingForSecondOperand, error]);

    const inputDecimal = useCallback(() => {
        if (error) return;
        if (waitingForSecondOperand) {
            setDisplayValue('0.');
            setWaitingForSecondOperand(false);
            return;
        }
        if (!displayValue.includes('.')) {
            setDisplayValue(displayValue + '.');
        }
    }, [displayValue, waitingForSecondOperand, error]);

    const toggleSign = useCallback(() => {
        if (error) return;
        setDisplayValue(String(parseFloat(displayValue) * -1));
    }, [displayValue, error]);

    const inputPercent = useCallback(() => {
        if (error) return;
        setDisplayValue(String(parseFloat(displayValue) / 100));
    }, [displayValue, error]);

    const calculate = (op1: number, op: string, op2: number): number => {
        switch (op) {
            case '+': return op1 + op2;
            case '-': return op1 - op2;
            case '×': return op1 * op2;
            case '÷': return op1 / op2;
            default: return op2;
        }
    };

    const performOperation = useCallback((nextOperator: string) => {
        if (error) return;
        const inputValue = parseFloat(displayValue);

        if (isNaN(inputValue)) {
             setError(true);
             return;
        }

        if (firstOperand !== null && operator && !waitingForSecondOperand) {
            const result = calculate(firstOperand, operator, inputValue);
            if (!isFinite(result)) {
                setError(true);
                return;
            }
            setDisplayValue(String(result));
            setFirstOperand(result);
        } else {
            setFirstOperand(inputValue);
        }

        setWaitingForSecondOperand(true);
        setOperator(nextOperator);
    }, [displayValue, firstOperand, operator, waitingForSecondOperand, error]);

    const handleEquals = useCallback(() => {
         if (error || operator === null || firstOperand === null) return;
        
        const inputValue = parseFloat(displayValue);
        if (isNaN(inputValue)) {
             setError(true);
             return;
        }

        const result = calculate(firstOperand, operator, inputValue);
        if (!isFinite(result)) {
            setError(true);
            return;
        }

        setDisplayValue(String(result));
        setFirstOperand(null);
        setOperator(null);
        setWaitingForSecondOperand(false);
    }, [displayValue, firstOperand, operator, error]);

    const buttons = [
        { label: getClearButtonLabel(), variant: 'special' as ButtonVariant, action: handleClearClick },
        { label: '+/-', variant: 'special' as ButtonVariant, action: toggleSign },
        { label: '%', variant: 'special' as ButtonVariant, action: inputPercent },
        { label: '÷', variant: 'operator' as ButtonVariant, action: () => performOperation('÷') },
        { label: '7', variant: 'number' as ButtonVariant, action: () => inputDigit('7') },
        { label: '8', variant: 'number' as ButtonVariant, action: () => inputDigit('8') },
        { label: '9', variant: 'number' as ButtonVariant, action: () => inputDigit('9') },
        { label: '×', variant: 'operator' as ButtonVariant, action: () => performOperation('×') },
        { label: '4', variant: 'number' as ButtonVariant, action: () => inputDigit('4') },
        { label: '5', variant: 'number' as ButtonVariant, action: () => inputDigit('5') },
        { label: '6', variant: 'number' as ButtonVariant, action: () => inputDigit('6') },
        { label: '-', variant: 'operator' as ButtonVariant, action: () => performOperation('-') },
        { label: '1', variant: 'number' as ButtonVariant, action: () => inputDigit('1') },
        { label: '2', variant: 'number' as ButtonVariant, action: () => inputDigit('2') },
        { label: '3', variant: 'number' as ButtonVariant, action: () => inputDigit('3') },
        { label: '+', variant: 'operator' as ButtonVariant, action: () => performOperation('+') },
        { label: '0', variant: 'number' as ButtonVariant, className: 'col-span-2 !justify-start pl-8', action: () => inputDigit('0') },
        { label: '.', variant: 'number' as ButtonVariant, action: inputDecimal },
        { label: '=', variant: 'operator' as ButtonVariant, action: handleEquals },
    ];

    return (
        <div className="w-full max-w-xs mx-auto bg-black p-2 rounded-lg font-sans">
            <Display value={displayValue} error={error} />
            <div className="grid grid-cols-4 gap-3">
                {buttons.map((btn) => (
                    <Button
                        key={btn.label}
                        label={btn.label}
                        variant={btn.variant}
                        onClick={btn.action}
                        className={btn.className}
                        isActive={btn.variant === 'operator' && operator === btn.label && waitingForSecondOperand}
                    />
                ))}
            </div>
        </div>
    );
};

export default App;
