/* Builds the page from CALCULATORS and handles validation. */
const el = (tag, props = {}, ...children) => {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
};
const nav = document.getElementById('nav'), main = document.getElementById('main');

CALCULATORS.forEach(calc => {
  const inputs = {};
  const form = el('form', {noValidate:true});
  const error = el('p', {className:'error', role:'alert'});
  const results = el('dl', {ariaLive:'polite'});
  const clear = () => { error.textContent = ''; results.replaceChildren();
    Object.values(inputs).forEach(i => i.removeAttribute('aria-invalid')); };
  const showFields = () => calc.fields.filter(f => f.when).forEach(f =>
    inputs[f.id].parentNode.hidden = inputs.method.value !== f.when);

  calc.fields.forEach(f => {
    const input = f.type === 'select' ? el('select', {}, ...f.options.map(o => el('option', {}, o)))
      : f.type === 'textarea' ? el('textarea', {rows:5})
      : el('input', {inputMode: f.min < 0 ? 'text' : 'decimal'});
    input.id = `${calc.id}-${f.id}`;
    inputs[f.id] = input;
    form.append(el('label', {}, f.label, input));
  });

  const example = el('button', {type:'button'}, 'Load worked example');
  example.onclick = () => { calc.fields.forEach(f => inputs[f.id].value = f.value ?? f.options[0]);
    showFields(); form.requestSubmit(); };
  form.append(el('button', {type:'submit'}, 'Calculate'), ' ', example);
  form.oninput = () => { showFields(); clear(); };

  form.onsubmit = event => {
    event.preventDefault();
    clear();
    try {
      const values = {};
      for (const f of calc.fields) {
        const input = inputs[f.id];
        if (input.parentNode.hidden) continue;
        if (f.type) { values[f.id] = input.value; continue; }
        const n = parseNumber(input.value);
        // Without an explicit min, a value must be greater than zero
        if (!Number.isFinite(n) || (f.min === undefined ? n <= 0 : n < f.min)) {
          input.setAttribute('aria-invalid', 'true');
          input.focus();
          throw new Error(`${f.label}: enter a number ${f.min === undefined ? 'greater than 0' : 'of at least ' + f.min}.`);
        }
        values[f.id] = n;
      }
      const rows = calc.calculate(values);
      if (rows.some(r => /∞|NaN/.test(r[1]))) throw new Error('These figures are too large to calculate.');
      results.append(...rows.map(([k, v]) => el('div', {}, el('dt', {}, k), el('dd', {}, v))));
    } catch (e) { error.textContent = e.message; }
  };

  const section = el('section', {id:calc.id}, el('h2', {}, calc.name), form, error, results,
    el('h3', {}, 'How it is calculated'), el('p', {}, calc.help),
    el('h3', {}, 'Worked example'), el('p', {}, calc.example));
  const tab = el('button', {type:'button'}, calc.name);
  tab.onclick = () => { location.hash = calc.id; };
  nav.append(tab);
  main.append(section);
  showFields();
});

function showCurrent() {
  const id = CALCULATORS.some(c => '#' + c.id === location.hash) ? location.hash.slice(1) : CALCULATORS[0].id;
  [...main.querySelectorAll('section')].forEach((s, i) => {
    s.hidden = s.id !== id;
    nav.children[i].setAttribute('aria-current', s.id === id);
  });
}
addEventListener('hashchange', showCurrent);
showCurrent();
