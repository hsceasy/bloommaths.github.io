(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const input = byId('equation-balance-input');
  if (!input) return;
  function update() {
    const x = Number(input.value);
    if (!Number.isInteger(x) || x < 0 || x > 8) return;
    const left = 2*x+3, right = 11, delta = left-right;
    const spin = delta === 0 ? 0 : delta > 0 ? -9 : 9;
    byId('equation-balance-x').textContent = String(x);
    byId('equation-balance-left').textContent = String(left);
    byId('equation-balance-beam').setAttribute('transform','rotate('+spin+' 170 112)');
    byId('equation-balance-working').textContent = '2 × '+x+' + 3 = '+left+'; the right-hand side is '+right+'.';
    const feedback=byId('equation-balance-feedback');
    feedback.textContent = delta===0 ? 'Balanced! x = '+x+' is a solution.' : delta<0 ? 'The left side is smaller. Try a larger value of x.' : 'The left side is larger. Try a smaller value of x.';
    feedback.className = delta===0 ? 'balanced' : '';
    byId('equation-balance-diagram').setAttribute('aria-label','Left side '+left+' and right side '+right+'; '+(delta===0?'both sides are equal.':delta<0?'right side is larger.':'left side is larger.'));
  }
  input.addEventListener('input',update);
  update();
})();
