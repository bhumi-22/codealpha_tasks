const display = document.getElementById('display');
const tape    = document.getElementById('tape');
const keys    = document.querySelector('.keys');

let current   = '0';     // value currently shown
let previous  = null;    // value stored before an operator was pressed
let operator  = null;    // pending operator: + − × ÷
let justEvaluated = false; // true right after "=" was pressed

const MAX_DIGITS = 12;

function formatNumber(numStr) {
  if (numStr === 'Error') return numStr;
  const [intPart, decPart] = numStr.split('.');
  const withCommas = Number(intPart).toLocaleString('en-US');
  return decPart !== undefined ? `${withCommas}.${decPart}` : withCommas;
}

function updateDisplay() {
  display.textContent = formatNumber(current);
  tape.textContent = previous !== null
    ? `${formatNumber(previous)} ${operator}`
    : '\u00A0';
}

function inputDigit(digit) {
  if (justEvaluated) {
    current = digit;
    justEvaluated = false;
  } else if (current === '0') {
    current = digit;
  } else if (current.replace('-', '').replace('.', '').length < MAX_DIGITS) {
    current += digit;
  }
  updateDisplay();
}

function inputDecimal() {
  if (justEvaluated) {
    current = '0.';
    justEvaluated = false;
  } else if (!current.includes('.')) {
    current += '.';
  }
  updateDisplay();
}

function clearAll() {
  current = '0';
  previous = null;
  operator = null;
  justEvaluated = false;
  updateDisplay();
}

function backspace() {
  if (justEvaluated) return;
  current = current.length > 1 ? current.slice(0, -1) : '0';
  updateDisplay();
}

function toggleSign() {
  if (current === '0') return;
  current = current.startsWith('-') ? current.slice(1) : '-' + current;
  updateDisplay();
}

function percent() {
  current = String(parseFloat(current) / 100);
  updateDisplay();
}

function compute(a, op, b) {
  switch (op) {
    case '+': return a + b;
    case '−': return a - b;
    case '×': return a * b;
    case '÷': return b === 0 ? NaN : a / b;
    default:  return b;
  }
}

function trimResult(num) {
  if (!isFinite(num)) return 'Error';
  let str = String(Math.round((num + Number.EPSILON) * 1e10) / 1e10);
  if (str.replace('-', '').replace('.', '').length > MAX_DIGITS) {
    str = num.toExponential(6);
  }
  return str;
}

function setOperator(op) {
  if (operator && !justEvaluated && previous !== null) {
    const result = compute(parseFloat(previous), operator, parseFloat(current));
    current = trimResult(result);
  }
  previous = current;
  operator = op;
  justEvaluated = false;
  current = '0';
  updateDisplay();
  highlightOperator(op);
}

function highlightOperator(op) {
  document.querySelectorAll('.key--op').forEach(btn => {
    btn.classList.toggle('is-active', btn.dataset.op === op);
  });
}

function equals() {
  if (operator === null || previous === null) return;
  const result = compute(parseFloat(previous), operator, parseFloat(current));
  tape.textContent = `${formatNumber(previous)} ${operator} ${formatNumber(current)} =`;
  current = trimResult(result);
  previous = null;
  operator = null;
  justEvaluated = true;
  display.textContent = formatNumber(current);
  highlightOperator(null);
}

// --- Click handling (event delegation) ---
keys.addEventListener('click', (e) => {
  const btn = e.target.closest('.key');
  if (!btn) return;

  if (btn.dataset.num !== undefined) {
    inputDigit(btn.dataset.num);
    return;
  }

  switch (btn.dataset.action) {
    case 'clear':     clearAll(); break;
    case 'backspace':  backspace(); break;
    case 'percent':    percent(); break;
    case 'decimal':    inputDecimal(); break;
    case 'operator':   setOperator(btn.dataset.op); break;
    case 'equals':     equals(); break;
  }
});

// --- Keyboard support ---
window.addEventListener('keydown', (e) => {
  const { key } = e;

  if (/^[0-9]$/.test(key)) {
    inputDigit(key);
    flashKey(`[data-num="${key}"]`);
    return;
  }

  const opMap = { '+': '+', '-': '−', '*': '×', '/': '÷' };
  if (opMap[key]) {
    e.preventDefault();
    setOperator(opMap[key]);
    flashKey(`[data-op="${opMap[key]}"]`);
    return;
  }

  if (key === '.') { inputDecimal(); flashKey('[data-action="decimal"]'); return; }
  if (key === 'Enter' || key === '=') { e.preventDefault(); equals(); flashKey('[data-action="equals"]'); return; }
  if (key === 'Backspace') { backspace(); flashKey('[data-action="backspace"]'); return; }
  if (key === 'Escape') { clearAll(); flashKey('[data-action="clear"]'); return; }
  if (key === '%') { percent(); flashKey('[data-action="percent"]'); return; }
});

function flashKey(selector) {
  const btn = document.querySelector(selector);
  if (!btn) return;
  btn.classList.add('is-pressed');
  setTimeout(() => btn.classList.remove('is-pressed'), 100);
}

updateDisplay();