(() => {
  const link = document.getElementById('draft');
  const device = document.getElementById('device');
  const issue = document.getElementById('issue');
  function refresh() {
    const subject = device.value + ' — ' + issue.value;
    const body = ['Hello,', '', 'I’d like help with ' + issue.value.toLowerCase() + '.', 'Device or business: ' + device.value, 'Town or remote preference: ', 'What happened: ', 'Good time to reach me: '].join('\r\n');
    link.href = 'mailto:hello@greenmountainfog.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
  }
  for (const field of [device, issue]) field.addEventListener('change', refresh);
  window.addEventListener('pageshow', refresh);
  refresh();
  document.getElementById('choices').hidden = false;
})();
