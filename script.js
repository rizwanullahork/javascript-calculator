const display = document.getElementById('display');
const OPERATORS = ['+', '-', '*', '/'];

// Append a digit, decimal point, or operator to the display
function appendToDisplay(value) {
  if (!value) return;

  if (display.value === 'Error') {
    display.value = '';
  }

  const current = display.value;
  const lastChar = current.slice(-1);

  if (OPERATORS.includes(value)) {
    if (current === '') {
      if (value === '-') {
        display.value = '-';
      }
      return;
    }
    if (OPERATORS.includes(lastChar)) {
      if (current.length === 1 && lastChar === '-') return;
      display.value = current.slice(0, -1) + value;
      return;
    }
  }

  if (value === '.') {
    const lastSegment = current.split(/[+\-*/]/).pop();
    if (lastSegment.includes('.')) return;
    if (lastSegment === '') {
      display.value += '0.';
      return;
    }
  }

  display.value += value;
}

// Clear the display
function clearDisplay() {
  display.value = '';
}

// Delete the last character
function deleteLast() {
  if (display.value === 'Error') {
    display.value = '';
    return;
  }
  display.value = display.value.slice(0, -1);
}

// Safely evaluate a basic arithmetic expression (+, -, *, /)
function evaluateExpression(expr) {
  const tokens = [];
  let i = 0;

  while (i < expr.length) {
    const ch = expr[i];
    if ((ch >= '0' && ch <= '9') || ch === '.' || (ch === '-' && (i === 0 || OPERATORS.includes(expr[i - 1])))) {
      let numStr = ch;
      i++;
      while (i < expr.length && ((expr[i] >= '0' && expr[i] <= '9') || expr[i] === '.')) {
        numStr += expr[i];
        i++;
      }
      const num = Number(numStr);
      if (numStr === '' || numStr === '-' || numStr === '.' || numStr === '-.' || Number.isNaN(num)) {
        throw new Error('Invalid number');
      }
      tokens.push(num);
    } else if (OPERATORS.includes(ch)) {
      tokens.push(ch);
      i++;
    } else {
      throw new Error('Invalid character');
    }
  }

  if (tokens.length === 0 || typeof tokens[tokens.length - 1] !== 'number') {
    throw new Error('Incomplete expression');
  }

  // First pass: * and /
  const highPrec = [tokens[0]];
  for (let j = 1; j < tokens.length; j += 2) {
    const op = tokens[j];
    const right = tokens[j + 1];
    if (op === '*') {
      highPrec[highPrec.length - 1] *= right;
    } else if (op === '/') {
      if (right === 0) throw new Error('Division by zero');
      highPrec[highPrec.length - 1] /= right;
    } else {
      highPrec.push(op, right);
    }
  }

  // Second pass: + and -
  let result = highPrec[0];
  for (let j = 1; j < highPrec.length; j += 2) {
    const op = highPrec[j];
    const right = highPrec[j + 1];
    result = op === '+' ? result + right : result - right;
  }

  if (!Number.isFinite(result)) throw new Error('Invalid result');
  return Math.round(result * 1e10) / 1e10;
}

// Calculate and display the result
function calculateResult() {
  const expr = display.value.trim();
  if (!expr || expr === 'Error') return;

  try {
    display.value = String(evaluateExpression(expr));
  } catch {
    display.value = 'Error';
  }
}
