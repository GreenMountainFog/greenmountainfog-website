(() => {
  const link = document.getElementById('draft');
  const device = document.getElementById('device');
  const issue = document.getElementById('issue');
  function refresh() {
    const subject = device.value + ' — ' + issue.value;
    const body = ['Hello,', '', 'Request: ' + issue.value, 'Device or business: ' + device.value, 'Town or remote preference: ', 'What happened: ', 'Good time to reach me: '].join('\r\n');
    link.href = 'mailto:hello@greenmountainfog.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
  }
  function selectTopic() {
    const topic = location.hash.slice(1);
    const match = Array.from(issue.options).find(option => option.dataset.topic === topic);
    if (match) issue.value = match.value;
    refresh();
  }
  window.addEventListener('hashchange', selectTopic);
  for (const field of [device, issue]) field.addEventListener('change', refresh);
  window.addEventListener('pageshow', refresh);
  selectTopic();
  document.getElementById('choices').hidden = false;
})();
