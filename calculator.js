// DOM Elements
const previousOperandElement = document.getElementById('previous-operand');
const currentOperandElement = document.getElementById('current-operand');
const numberBaseElement = document.getElementById('number-base');
const numberButtons = document.querySelectorAll('.number');
const operatorButtons = document.querySelectorAll('.operator');
const functionButtons = document.querySelectorAll('.function-btn');
const scientificButtons = document.querySelectorAll('.scientific-btn');
const programmerButtons = document.querySelectorAll('.programmer-btn');
const modeTabs = document.querySelectorAll('.mode-tab');
const calculator = document.querySelector('.calculator');

// Calculator state
let currentOperand = '0';
let previousOperand = '';
let operation = undefined;
let resetScreen = false;
let currentMode = 'standard';
let angleUnit = 'DEG'; // DEG or RAD
let currentBase = 'DEC'; // DEC, BIN, OCT, HEX
let isInverse = false;
let isHyperbolic = false;

// Update the display
function updateDisplay() {
    currentOperandElement.innerText = formatNumber(currentOperand);
    if (operation) {
        previousOperandElement.innerText = `${formatNumber(previousOperand)} ${operation}`;
    } else {
        previousOperandElement.innerText = formatNumber(previousOperand);
    }
    numberBaseElement.textContent = currentBase;
}

// Format number based on current base
function formatNumber(number) {
    if (currentMode !== 'programmer') return number;
    
    const num = parseInt(number) || 0;
    switch(currentBase) {
        case 'BIN': return num.toString(2);
        case 'OCT': return num.toString(8);
        case 'HEX': return num.toString(16).toUpperCase();
        default: return number;
    }
}

// Append number to current operand
function appendNumber(number) {
    if (number === '.' && currentOperand.includes('.')) return;
    
    if (currentMode === 'programmer' && currentBase !== 'DEC') {
        const validChars = {
            'BIN': ['0', '1'],
            'OCT': ['0', '1', '2', '3', '4', '5', '6', '7'],
            'HEX': ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', 'A', 'B', 'C', 'D', 'E', 'F', 'a', 'b', 'c', 'd', 'e', 'f']
        };
        
        if (!validChars[currentBase].includes(number.toUpperCase())) return;
    }

    if (currentOperand === '0' && number !== '.') {
        currentOperand = number;
    } else if (resetScreen) {
        currentOperand = number;
        resetScreen = false;
    } else {
        currentOperand += number;
    }
}

// Choose operation
function chooseOperation(op) {
    if (currentOperand === '') return;
    if (previousOperand !== '') {
        compute();
    }
    operation = op;
    previousOperand = currentOperand;
    currentOperand = '';
}

// Compute the result
function compute() {
    let computation;
    const prev = parseFloat(previousOperand);
    const current = parseFloat(currentOperand);
    
    if (isNaN(prev) || isNaN(current)) return;
    
    switch (operation) {
        case '+':
            computation = prev + current;
            break;
        case '-':
            computation = prev - current;
            break;
        case '*':
            computation = prev * current;
            break;
        case '/':
            computation = prev / current;
            break;
        case '%':
            computation = prev % current;
            break;
        default:
            return;
    }
    
    currentOperand = computation.toString();
    operation = undefined;
    previousOperand = '';
    resetScreen = true;
}

// Clear the calculator
function clear() {
    currentOperand = '0';
    previousOperand = '';
    operation = undefined;
    isInverse = false;
    isHyperbolic = false;
    document.querySelectorAll('.scientific-btn.active').forEach(btn => btn.classList.remove('active'));
    document.querySelectorAll('.programmer-btn.active').forEach(btn => btn.classList.remove('active'));
}

// Delete the last digit
function deleteNumber() {
    if (currentOperand.length === 1) {
        currentOperand = '0';
    } else {
        currentOperand = currentOperand.slice(0, -1);
    }
}

// Handle scientific functions
function handleScientificFunction(func) {
    let current = parseFloat(currentOperand) || 0;
    let result;
    
    try {
        // Handle angle unit conversion
        const toRadians = (angle) => angleUnit === 'DEG' ? angle * (Math.PI / 180) : angle;
        
        // Handle inverse functions
        const getFunction = (normal, inverse, hyper, invHyper) => {
            if (isHyperbolic) {
                return isInverse ? invHyper : hyper;
            }
            return isInverse ? inverse : normal;
        };
        
        const trigFunctions = {
            sin: getFunction(Math.sin, Math.asin, Math.sinh, Math.asinh),
            cos: getFunction(Math.cos, Math.acos, Math.cosh, Math.acosh),
            tan: getFunction(Math.tan, Math.atan, Math.tanh, Math.atanh)
        };

        switch (func) {
            // Basic operations
            case 'sqrt': 
                if (current < 0) throw new Error('Invalid input');
                result = Math.sqrt(current); 
                break;
                
            // Trigonometric functions
            case 'sin':
            case 'cos':
            case 'tan':
                const rad = toRadians(current);
                result = trigFunctions[func](rad);
                // Handle potential precision issues with tan(90°)
                if (!isFinite(result)) {
                    throw new Error('Undefined');
                }
                // Round to avoid floating point precision issues
                result = Math.round(result * 1e12) / 1e12;
                break;
                
            // Logarithmic functions
            case 'log': 
                if (current <= 0) throw new Error('Invalid input');
                result = Math.log10(current); 
                break;
            case 'ln': 
                if (current <= 0) throw new Error('Invalid input');
                result = Math.log(current); 
                break;
                
            // Constants
            case 'pi': 
                currentOperand = Math.PI.toString();
                updateDisplay();
                return;
            case 'e': 
                currentOperand = Math.E.toString();
                updateDisplay();
                return;
                
            // Factorial
            case 'fact': 
                if (!Number.isInteger(current) || current < 0) throw new Error('Invalid input');
                result = factorial(current);
                break;
                
            // Power operation
            case 'pow': 
                operation = '^';
                previousOperand = currentOperand;
                currentOperand = '';
                updateDisplay();
                return;
                
            // Parentheses
            case '(':
            case ')':
                currentOperand += func;
                updateDisplay();
                return;
                
            // Angle unit toggles
            case 'deg':
                angleUnit = 'DEG';
                document.querySelector('[data-operator="deg"]').classList.add('active');
                document.querySelector('[data-operator="rad"]').classList.remove('active');
                return;
            case 'rad':
                angleUnit = 'RAD';
                document.querySelector('[data-operator="rad"]').classList.add('active');
                document.querySelector('[data-operator="deg"]').classList.remove('active');
                return;
                
            // Function toggles
            case 'inv':
                isInverse = !isInverse;
                document.querySelector('[data-operator="inv"]').classList.toggle('active');
                return;
            case 'hyp':
                isHyperbolic = !isHyperbolic;
                document.querySelector('[data-operator="hyp"]').classList.toggle('active');
                return;
                
            default:
                console.warn('Unknown function:', func);
                return;
        }
        
        // Update the display with the result
        if (result !== undefined) {
            // Format the result to avoid long decimal places
            currentOperand = parseFloat(result.toFixed(10)).toString();
            updateDisplay();
        }
        
    } catch (error) {
        // Handle errors gracefully
        currentOperand = 'Error';
        updateDisplay();
        
        // Reset after a short delay
        setTimeout(() => {
            currentOperand = '0';
            updateDisplay();
        }, 1000);
    }
}

// Factorial function
function factorial(n) {
    if (n < 0) return NaN;
    if (n === 0 || n === 1) return 1;
    let result = 1;
    for (let i = 2; i <= n; i++) {
        result *= i;
    }
    return result;
}

// Initialize the calculator
function init() {
    // Set initial mode to standard
    currentMode = 'standard';
    document.querySelector('.mode-tab[data-mode="standard"]').classList.add('active');
    calculator.className = 'calculator';
    
    setupEventListeners();
    updateDisplay();
}

// Set up all event listeners
function setupEventListeners() {
    // Number buttons
    numberButtons.forEach(button => {
        button.addEventListener('click', () => {
            appendNumber(button.dataset.number);
            updateDisplay();
        });
    });

    // Operator buttons
    operatorButtons.forEach(button => {
        button.addEventListener('click', () => {
            if (button.dataset.operator === '=') {
                compute();
            } else {
                chooseOperation(button.dataset.operator);
            }
            updateDisplay();
        });
    });

    // Function buttons (AC, DEL)
    functionButtons.forEach(button => {
        button.addEventListener('click', () => {
            if (button.dataset.function === 'clear') {
                clear();
            } else if (button.dataset.function === 'backspace') {
                deleteNumber();
            }
            updateDisplay();
        });
    });

    // Scientific buttons
    scientificButtons.forEach(button => {
        button.addEventListener('click', () => {
            handleScientificFunction(button.dataset.operator);
        });
    });

    // Programmer buttons
    programmerButtons.forEach(button => {
        button.addEventListener('click', () => {
            if (button.dataset.base) {
                handleProgrammerFunction('base', button.dataset.base);
            } else if (button.dataset.operator) {
                handleProgrammerFunction(button.dataset.operator);
            }
        });
    });

    // Mode tabs
    modeTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            // Reset calculator when switching modes
            clear();
            
            // Update UI
            modeTabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            currentMode = tab.dataset.mode;
            
            // Update calculator class to show/hide panels
            calculator.className = 'calculator';
            if (currentMode === 'scientific') {
                calculator.classList.add('scientific-mode');
            } else if (currentMode === 'programmer') {
                calculator.classList.add('programmer-mode');
                updateNumberBase(currentBase);
            }
            
            updateDisplay();
        });
    });

    // Keyboard support
    document.addEventListener('keydown', handleKeyPress);
}

// Handle keyboard input
function handleKeyPress(e) {
    if ((e.key >= '0' && e.key <= '9') || e.key === '.') {
        appendNumber(e.key);
        updateDisplay();
    } else if (['+', '-', '*', '/', '%', '^', '&', '|', '~'].includes(e.key)) {
        chooseOperation(e.key);
        updateDisplay();
    } else if (e.key === 'Enter' || e.key === '=') {
        e.preventDefault();
        compute();
        updateDisplay();
    } else if (e.key === 'Backspace') {
        deleteNumber();
        updateDisplay();
    } else if (e.key === 'Escape') {
        clear();
        updateDisplay();
    } else if (e.key === 'd' && e.ctrlKey) {
        // Toggle degree/radian mode
        angleUnit = angleUnit === 'DEG' ? 'RAD' : 'DEG';
        updateDisplay();
    }
}

// Handle programmer functions
function handleProgrammerFunction(func, value) {
    let current = parseInt(currentOperand) || 0;
    let result;

    if (func === 'base') {
        currentBase = value;
        updateNumberBase(value);
        return;
    }

    switch (func) {
        case 'and': result = current & value; break;
        case 'or': result = current | value; break;
        case 'xor': result = current ^ value; break;
        case 'not': 
        case '~': 
            result = ~current;
            // Convert to unsigned 32-bit integer
            result = result >>> 0;
            break;
        case 'lsh': 
        case '<<': 
            result = current << 1; 
            break;
        case 'rsh': 
        case '>>': 
            result = current >> 1; 
            break;
        case 'mod': 
            if (previousOperand) {
                const prev = parseInt(previousOperand) || 0;
                result = prev % current;
            }
            break;
        default:
            // Handle bitwise operations from the UI
            if (['&', '|', '^', '<<', '>>'].includes(func)) {
                operation = func;
                previousOperand = currentOperand;
                currentOperand = '';
                updateDisplay();
                return;
            }
            return;
    }

    if (result !== undefined) {
        currentOperand = result.toString();
        updateDisplay();
    }
}

// Update number base display
function updateNumberBase(base) {
    currentBase = base;
    document.querySelectorAll('.programmer-btn[data-base]').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.base === base);
    });
    updateDisplay();
}

// Initialize the calculator when the page loads
window.addEventListener('DOMContentLoaded', init);
