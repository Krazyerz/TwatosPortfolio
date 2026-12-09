(function () {
  var out = document.getElementById('out');
  var body = document.getElementById('body');
  var form = document.getElementById('form');
  var input = document.getElementById('cmd');
  var term = document.getElementById('term');
  var history = [], pos = 0;

  var cmds = {
    'help': 'commands: help, whoami, ls, cat winnings.txt, git log, gamble, sudo, clear',
    'whoami': 'twatosphere',
    'ls': '[gambling-site]/  [project]/  [project]/',
    'cat winnings.txt': '$0.00',
    'git log': 'a3f9c1e fix: make it lose more\n7b21d0a add feature nobody wanted\n1c0ffee initial commit (it did not work)',
    'sudo': 'nice try.'
  };

  function print(text) {
    out.textContent += text + '\n';
    body.scrollTop = body.scrollHeight;
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var raw = input.value.trim();
    var cmd = raw.toLowerCase().replace(/\s+/g, ' ');
    input.value = '';
    print('$ ' + raw);
    if (!raw) return;
    history.push(raw);
    pos = history.length;
    if (cmd === 'clear') { out.textContent = ''; return; }
    if (cmd === 'gamble') {
      print(Math.random() < 0.001 ? 'You won. This is a bug, we are fixing it.' : 'You lost. Balance: $0.00');
    } else if (cmd.indexOf('sudo') === 0) {
      print(cmds.sudo);
    } else if (Object.prototype.hasOwnProperty.call(cmds, cmd)) {
      print(cmds[cmd]);
    } else {
      print('command not found: ' + raw + '. Try help.');
    }
  });

  input.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowUp' && history.length) {
      e.preventDefault();
      pos = Math.max(0, pos - 1);
      input.value = history[pos];
    } else if (e.key === 'ArrowDown' && history.length) {
      e.preventDefault();
      pos = Math.min(history.length, pos + 1);
      input.value = history[pos] || '';
    }
  });

  body.addEventListener('click', function (e) {
    if (window.getSelection().toString() === '') input.focus();
  });
})();
