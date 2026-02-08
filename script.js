const display = document.getElementById('result');
const expressionDisplay = document.getElementById('expression');

let current = '0';
let previous = '';
let operator = null;
let shouldResetDisplay = false;

function updateDisplay() {
  display.textContent = current;
  expressionDisplay.textContent = previous + (operator ? ' ' + operatorSymbol(operator) : '');
}

function operatorSymbol(op) {
  const symbols = { add: '+', subtract: '\u2212', multiply: '\u00d7', divide: '\u00f7' };
  return symbols[op] || op;
}

function inputNumber(value) {
  if (shouldResetDisplay) {
    current = value;
    shouldResetDisplay = false;
  } else {
    current = current === '0' ? value : current + value;
  }
  updateDisplay();
}

function inputDecimal() {
  if (shouldResetDisplay) {
    current = '0.';
    shouldResetDisplay = false;
  } else if (!current.includes('.')) {
    current += '.';
  }
  updateDisplay();
}

function handleOperator(nextOperator) {
  const value = parseFloat(current);

  if (operator && !shouldResetDisplay) {
    const prev = parseFloat(previous);
    const result = calculate(prev, value, operator);
    current = formatResult(result);
    previous = current;
  } else {
    previous = current;
  }

  operator = nextOperator;
  shouldResetDisplay = true;
  updateDisplay();
}

function calculate(a, b, op) {
  switch (op) {
    case 'add': return a + b;
    case 'subtract': return a - b;
    case 'multiply': return a * b;
    case 'divide': return b !== 0 ? a / b : NaN;
    default: return b;
  }
}

function formatResult(num) {
  if (!isFinite(num)) return 'Error';
  const str = parseFloat(num.toPrecision(12)).toString();
  return str.length > 14 ? parseFloat(num).toExponential(6) : str;
}

function handleEquals() {
  if (!operator) return;
  const prev = parseFloat(previous);
  const value = parseFloat(current);
  const result = calculate(prev, value, operator);
  expressionDisplay.textContent = previous + ' ' + operatorSymbol(operator) + ' ' + current + ' =';
  current = formatResult(result);
  display.textContent = current;
  operator = null;
  previous = '';
  shouldResetDisplay = true;
}

function clear() {
  current = '0';
  previous = '';
  operator = null;
  shouldResetDisplay = false;
  updateDisplay();
}

function toggleSign() {
  if (current !== '0') {
    current = current.startsWith('-') ? current.slice(1) : '-' + current;
    updateDisplay();
  }
}

function percent() {
  current = formatResult(parseFloat(current) / 100);
  updateDisplay();
}

document.querySelector('.buttons').addEventListener('click', (e) => {
  const btn = e.target.closest('.btn');
  if (!btn) return;

  const action = btn.dataset.action;

  switch (action) {
    case 'number': inputNumber(btn.dataset.value); break;
    case 'decimal': inputDecimal(); break;
    case 'add':
    case 'subtract':
    case 'multiply':
    case 'divide': handleOperator(action); break;
    case 'equals': handleEquals(); break;
    case 'clear': clear(); break;
    case 'toggle-sign': toggleSign(); break;
    case 'percent': percent(); break;
  }
});

document.addEventListener('keydown', (e) => {
  if (e.key >= '0' && e.key <= '9') inputNumber(e.key);
  else if (e.key === '.') inputDecimal();
  else if (e.key === '+') handleOperator('add');
  else if (e.key === '-') handleOperator('subtract');
  else if (e.key === '*') handleOperator('multiply');
  else if (e.key === '/') { e.preventDefault(); handleOperator('divide'); }
  else if (e.key === 'Enter' || e.key === '=') handleEquals();
  else if (e.key === 'Escape') clear();
  else if (e.key === '%') percent();
});
