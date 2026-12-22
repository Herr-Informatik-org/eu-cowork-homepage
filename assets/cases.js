for (const block of document.querySelectorAll('[data-estimate]')) {
  const fields = [...block.querySelectorAll('input')];
  const result = block.querySelector('output');
  const rows = [...block.querySelectorAll('.estimate-chart>div')];
  const reset = block.querySelector('[data-reset]');
  function duration(minutes) {
    if (!Number.isFinite(minutes)) return '–';
    const h = Math.floor(Math.abs(minutes) / 60);
    const m = Math.abs(minutes) % 60;
    return (minutes < 0 ? '−' : '') + h + ' h' + (m ? ' ' + m + ' ' + block.dataset.minute : '');
  }
  function update() {
    const [cases, before, after, setup] = fields.map(field => field.valueAsNumber);
    const values = fields.every(field => field.validity.valid)
      ? [cases * before, cases * after + setup * 60] : [NaN, NaN];
    rows.forEach((row,i) => {
      row.querySelector('b').textContent = duration(values[i]);
      row.querySelector('i').style.width = (100 * values[i] / Math.max(1, ...values) || 0) + '%';
    });
    result.value = duration(values[0] - values[1]);
  }
  reset.hidden = false;
  reset.addEventListener('click', () => {
    for (const field of fields) field.value = field.defaultValue;
    update();
  });
  block.addEventListener('input', update);
  update();
}
