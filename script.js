const expressionEl = document.getElementById("expression");
const resultEl = document.getElementById("result");
const keysEl = document.querySelector(".keys");

const state = {
  current: "0",
  previous: null,
  operator: null,
  overwrite: false,
};

const ops = {
  "+": (a, b) => a + b,
  "-": (a, b) => a - b,
  "*": (a, b) => a * b,
  "/": (a, b) => (b === 0 ? NaN : a / b),
};

const symbols = { "+": "+", "-": "−", "*": "×", "/": "÷" };

function format(n) {
  if (!isFinite(n)) return "Error";
  const rounded = Math.round(n * 1e10) / 1e10;
  return String(rounded);
}

function render() {
  resultEl.textContent = state.current;
  resultEl.style.fontSize =
    state.current.length > 12 ? "28px" : state.current.length > 9 ? "34px" : "44px";
  expressionEl.innerHTML = state.previous !== null && state.operator
    ? `${format(state.previous)} ${symbols[state.operator]}`
    : "&nbsp;";
}

function inputNumber(digit) {
  if (state.overwrite || state.current === "0") {
    state.current = digit === "." ? "0." : digit;
    state.overwrite = false;
    return;
  }
  if (digit === "." && state.current.includes(".")) return;
  state.current = state.current === "0" && digit !== "." ? digit : state.current + digit;
}

function inputOperator(op) {
  if (state.operator && !state.overwrite) {
    const out = ops[state.operator](state.previous, parseFloat(state.current));
    state.previous = out;
    state.current = format(out);
  } else {
    state.previous = parseFloat(state.current);
  }
  state.operator = op;
  state.overwrite = true;
}

function equals() {
  if (state.operator === null || state.previous === null) return;
  const out = ops[state.operator](state.previous, parseFloat(state.current));
  expressionEl.innerHTML = `${format(state.previous)} ${symbols[state.operator]} ${format(parseFloat(state.current))} =`;
  state.previous = null;
  state.operator = null;
  state.current = format(out);
  state.overwrite = true;
  resultEl.textContent = state.current;
}

function clearAll() {
  state.current = "0";
  state.previous = null;
  state.operator = null;
  state.overwrite = false;
}

function toggleSign() {
  state.current = state.current.startsWith("-")
    ? state.current.slice(1)
    : state.current === "0"
      ? "0"
      : "-" + state.current;
}

function percent() {
  const value = parseFloat(state.current) / 100;
  state.current = format(state.previous !== null && state.operator ? state.previous * value : value);
  state.overwrite = true;
}

function backspace() {
  if (state.overwrite) return;
  state.current = state.current.length > 1 ? state.current.slice(0, -1) : "0";
  if (state.current === "-") state.current = "0";
}

keysEl.addEventListener("click", (e) => {
  const key = e.target.closest(".key");
  if (!key) return;

  if (key.dataset.num !== undefined) {
    inputNumber(key.dataset.num);
  } else if (key.dataset.op) {
    inputOperator(key.dataset.op);
  } else {
    switch (key.dataset.action) {
      case "clear":
        clearAll();
        break;
      case "sign":
        toggleSign();
        break;
      case "percent":
        percent();
        break;
      case "backspace":
        backspace();
        break;
      case "equals":
        equals();
        return;
    }
  }
  render();
});

document.addEventListener("keydown", (e) => {
  const k = e.key;
  if (/^[0-9.]$/.test(k)) inputNumber(k);
  else if (["+", "-", "*", "/"].includes(k)) inputOperator(k);
  else if (k === "Enter" || k === "=") return equals();
  else if (k === "Backspace") return backspace();
  else if (k === "Escape") return clearAll();
  else if (k === "%") return percent();
  else return;
  render();
});

render();
