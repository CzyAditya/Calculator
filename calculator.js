 let displayValue = '0';

    
    let firstOperand = null;

   
    let pendingOperator = null;

    
    let clearNextInput = false;


   
    function pressDigit(digit) {
      if (clearNextInput) {
       
        displayValue   = digit;
        clearNextInput = false;
      } else {
       
        if (displayValue.replace('-', '').length >= 9) return;

     
        displayValue = (displayValue === '0') ? digit : displayValue + digit;
      }

      updateClearButtonLabel();
      refreshDisplay();
    }


   
    function pressDecimal() {
      if (clearNextInput) {
        
        displayValue   = '0.';
        clearNextInput = false;
        refreshDisplay();
        return;
      }

     
      if (displayValue.includes('.')) return;

      displayValue += '.';
      refreshDisplay();
    }


   
    function pressOperator(operator) {
      const currentNumber = parseFloat(displayValue);

     
      if (pendingOperator && clearNextInput) {
        pendingOperator = operator;
        highlightOperator(operator);
        refreshExpression();
        return;
      }

     
      if (pendingOperator && firstOperand !== null) {
        const result = runMath(firstOperand, currentNumber, pendingOperator);
        if (result === null) return;   

        displayValue = niceNumber(result);
        firstOperand = result;         
        refreshDisplay();
      } else {
       
        firstOperand = currentNumber;
      }

      pendingOperator = operator;
      clearNextInput  = true;

      highlightOperator(operator);
      refreshExpression();
      updateClearButtonLabel();
    }


   
    function pressEquals() {
     
      if (!pendingOperator || firstOperand === null) return;

      const secondOperand = parseFloat(displayValue);
      const result        = runMath(firstOperand, secondOperand, pendingOperator);

      if (result === null) return;  

   
      displayValue    = niceNumber(result);
      firstOperand    = null;
      pendingOperator = null;
      clearNextInput  = true;

      document.getElementById('expression').textContent = '';
      clearOperatorHighlight();
      updateClearButtonLabel();
      refreshDisplay();
    }


   
    function pressClear() {
      const label = document.getElementById('btn-clear').textContent;

      if (label === 'AC') {
      
        displayValue    = '0';
        firstOperand    = null;
        pendingOperator = null;
        clearNextInput  = false;
        document.getElementById('expression').textContent = '';
        clearOperatorHighlight();
      } else {
       
        displayValue   = '0';
        clearNextInput = false;
      }

      updateClearButtonLabel();
      refreshDisplay();
    }


  
    function pressToggleSign() {
    
      if (displayValue === '0' || displayValue === 'Error') return;

      displayValue = displayValue.startsWith('-')
        ? displayValue.slice(1)       // remove the minus sign
        : '-' + displayValue;         // prepend a minus sign

      refreshDisplay();
    }


   
    function pressPercent() {
      const value  = parseFloat(displayValue);
      displayValue = niceNumber(value / 100);
      refreshDisplay();
    }


  
    function runMath(a, b, operator) {
      switch (operator) {
        case '+': return a + b;
        case '-': return a - b;
        case '*': return a * b;
        case '/':
          if (b === 0) {
            // You cannot divide by zero — show an error and stop
            showError();
            return null;
          }
          return a / b;
        default:
          return b;
      }
    }


   
    function niceNumber(value) {
     
      const clean = Math.round(value * 1e10) / 1e10;

      const str = String(clean);

     
      if (str.length > 10) {
        return parseFloat(clean.toPrecision(7)).toString();
      }

      return str;
    }


    function refreshDisplay() {
      const screen = document.getElementById('display');
      screen.textContent = displayValue;

     
      const len = displayValue.replace(/[-\.]/g, '').length;

      if      (len >= 9)  screen.style.fontSize = '2.6rem';
      else if (len >= 7)  screen.style.fontSize = '3.3rem';
      else if (len >= 5)  screen.style.fontSize = '4.1rem';
      else                screen.style.fontSize = '5rem';
    }


   
    function refreshExpression() {
      if (firstOperand === null) return;

      
      const symbol = { '+': '+', '-': '−', '*': '×', '/': '÷' }[pendingOperator] || '';
      document.getElementById('expression').textContent =
        `${niceNumber(firstOperand)} ${symbol}`;
    }


   
    function updateClearButtonLabel() {
      const isClean = displayValue === '0'
        && firstOperand    === null
        && pendingOperator === null;

      document.getElementById('btn-clear').textContent = isClean ? 'AC' : 'C';
    }


  
    function highlightOperator(operator) {
      clearOperatorHighlight();   

      const ids = { '+': 'btn-add', '-': 'btn-subtract', '*': 'btn-multiply', '/': 'btn-divide' };
      const id  = ids[operator];
      if (id) document.getElementById(id).classList.add('selected');
    }

    function clearOperatorHighlight() {
      document.querySelectorAll('.btn-op').forEach(btn => btn.classList.remove('selected'));
    }


   
    function showError() {
      displayValue    = 'Error';
      firstOperand    = null;
      pendingOperator = null;
      clearNextInput  = true;

      document.getElementById('expression').textContent = '';
      clearOperatorHighlight();
      updateClearButtonLabel();
      refreshDisplay();
    }


    
    document.addEventListener('keydown', function (e) {
      if (e.key >= '0' && e.key <= '9')            pressDigit(e.key);
      else if (e.key === '.')                       pressDecimal();
      else if (e.key === '+')                       pressOperator('+');
      else if (e.key === '-')                       pressOperator('-');
      else if (e.key === '*')                       pressOperator('*');
      else if (e.key === '/') { e.preventDefault(); pressOperator('/'); }
      else if (e.key === 'Enter' || e.key === '=')  pressEquals();
      else if (e.key === 'Escape')                  pressClear();
      else if (e.key === 'Backspace')               pressBackspace();
    });

    
    function pressBackspace() {
      if (clearNextInput || displayValue === 'Error') return;

     
      const isSingleDigit = displayValue.length === 1
        || (displayValue.length === 2 && displayValue.startsWith('-'));

      displayValue = isSingleDigit ? '0' : displayValue.slice(0, -1);

      updateClearButtonLabel();
      refreshDisplay();
    }