let currentInput = '';
let currentOperator = '';
let previousInput = '';
let calculationDone = false;
let lastExpression = '';

const display = document.getElementById('display');
const expressionDisplay = document.getElementById('expression');

const OPERATOR_SYMBOLS = {
    '+': '+',
    '-': '−',
    '*': '×',
    '/': '÷',
    '%': '%'
};

function updateDisplay() {
    display.textContent = currentInput || '0';
    if (!expressionDisplay) return;

    if (previousInput && currentOperator) {
        const symbol = OPERATOR_SYMBOLS[currentOperator] || currentOperator;
        expressionDisplay.textContent = `${previousInput} ${symbol}`;
    } else {
        expressionDisplay.textContent = lastExpression;
    }
}

function appendNumber(number) {
    if (calculationDone || currentInput === 'Error') {
        currentInput = number;
        calculationDone = false;
        lastExpression = '';
    } else {
        currentInput = currentInput === '0' ? number : currentInput + number;
    }
    updateDisplay();
}

function appendDecimal(decimal) {
    if (calculationDone || currentInput === 'Error') {
        currentInput = '0' + decimal;
        calculationDone = false;
        lastExpression = '';
    } else if (!currentInput.includes(decimal)) {
        currentInput = currentInput === '' ? '0' + decimal : currentInput + decimal;
    }
    updateDisplay();
}

function appendOperator(operator) {
    if (currentInput === 'Error') {
        clearDisplay();
        return;
    }

    lastExpression = '';
    if (currentInput !== '') {
        if (previousInput !== '') {
            calculate();
            if (currentInput === 'Error') return;
        }
        previousInput = currentInput;
        currentOperator = operator;
        currentInput = '';
        calculationDone = false;
        updateDisplay();
    } else if (previousInput !== '') {
        currentOperator = operator;
        updateDisplay();
    }
}

function calculate() {
    if (previousInput === '' || currentInput === '') return;

    const prev = parseFloat(previousInput);
    const current = parseFloat(currentInput);
    const symbol = OPERATOR_SYMBOLS[currentOperator] || currentOperator;

    if (Number.isNaN(prev) || Number.isNaN(current)) {
        currentInput = 'Error';
        previousInput = '';
        currentOperator = '';
        lastExpression = '';
        calculationDone = true;
        updateDisplay();
        return;
    }

    let result;
    switch (currentOperator) {
        case '+':
            result = prev + current;
            break;
        case '-':
            result = prev - current;
            break;
        case '*':
            result = prev * current;
            break;
        case '/':
            result = current === 0 ? 'Error' : prev / current;
            break;
        case '%':
            result = current === 0 ? 'Error' : prev % current;
            break;
        default:
            return;
    }

    if (typeof result === 'number') {
        if (!Number.isFinite(result)) {
            result = 'Error';
        } else {
            result = Math.round(result * 100000000) / 100000000;
        }
    }

    lastExpression = result === 'Error' ? '' : `${previousInput} ${symbol} ${currentInput} =`;
    currentInput = result.toString();
    previousInput = '';
    currentOperator = '';
    calculationDone = true;
    updateDisplay();
}

function clearDisplay() {
    currentInput = '';
    previousInput = '';
    currentOperator = '';
    calculationDone = false;
    lastExpression = '';
    updateDisplay();
}

function deleteLastChar() {
    if (calculationDone || currentInput === 'Error') {
        clearDisplay();
    } else {
        currentInput = currentInput.slice(0, -1);
        updateDisplay();
    }
}

if (typeof document !== 'undefined' && typeof document.addEventListener === 'function') {
    document.addEventListener('keydown', (event) => {
        const { key } = event;
        if (key >= '0' && key <= '9') {
            appendNumber(key);
        } else if (key === '.') {
            appendDecimal('.');
        } else if (['+', '-', '*', '/', '%'].includes(key)) {
            event.preventDefault();
            appendOperator(key);
        } else if (key === 'Enter' || key === '=') {
            event.preventDefault();
            calculate();
        } else if (key === 'Backspace') {
            deleteLastChar();
        } else if (key === 'Escape' || key.toLowerCase() === 'c') {
            clearDisplay();
        }
    });
}
