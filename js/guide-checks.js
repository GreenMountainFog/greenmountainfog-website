// Nothing leaves this page. The surrounding text and the print checklist work without JS.
(() => {
  const wifi = document.querySelector('#coverage');
  if (wifi) {
    const fields = Array.from(wifi.querySelectorAll('select'));
    const feedback = wifi.querySelector('output');
    const evaluate = () => {
      const [nearA, farA, nearB, farB] = fields.map(item => item.value);
      const values = [nearA, farA, nearB, farB];
      const missing = values.filter(v => !v).length;
      if (missing) {
        feedback.textContent = missing === 4 ? 'Choose a result for each spot to compare the two devices.' :
          (4 - missing) + ' of 4 results entered. Finish both rows for a suggestion.';
        return;
      }
      let note;
      if (values.every(v => v === 'yes')) {
        note = 'Both devices worked in both places. Repeat when the slowdown usually happens. If only one app fails, try its website too.';
      } else if (values.every(v => v === 'no')) {
        note = 'Both devices struggled even by the router. Try a second website and check for an outage before buying equipment.';
      } else if (nearA === 'yes' && nearB === 'yes' && farA === 'no' && farB === 'no') {
        note = 'Both devices lost service in the same spot. Test halfway back to the router to locate the edge of coverage.';
      } else if (nearA === farA && nearB === farB) {
        note = 'The problem follows device ' + (nearA === 'no' ? 'A' : 'B') + '. Compare the network names, then try a second app on that device.';
      } else if (nearA === 'no' && nearB === 'no' && farA === 'yes' && farB === 'yes') {
        note = 'Both devices worked better away from the router. Check which Wi-Fi network each joined and repeat in reverse order.';
      } else {
        note = 'The results are mixed. Swap the test order and check the network names. Note which device or spot fails twice.';
      }
      feedback.textContent = note;
    };
    wifi.addEventListener('change', evaluate);
    wifi.querySelector('button').addEventListener('click', () => {
      for (const field of fields) field.value = '';
      evaluate();
      fields[0].focus();
    });
    window.addEventListener('pageshow', evaluate);
    evaluate();
    wifi.hidden = false;
  }
  const list = document.querySelector('#opening-list');
  if (list) {
    const boxes = Array.from(list.querySelectorAll('input'));
    const update = () => {
      const count = boxes.filter(b => b.checked).length;
      list.querySelector('[role="status"]').textContent = count + ' of ' + boxes.length + ' checked';
    };
    list.addEventListener('change', update);
    list.querySelector('button').addEventListener('click', () => window.print());
    window.addEventListener('pageshow', update);
    update();
    list.querySelector('.tools').hidden = false;
  }
})();
