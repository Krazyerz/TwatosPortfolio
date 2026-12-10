(function () {
  'use strict';

  var THEME_KEY = 'twatos-theme';
  var SCRAMBLE_CHARS = '01!@#$%^&*_<>[]/\\|~';
  var NEARBY_KEYS = {
    a: 'sq', b: 'vn', c: 'xv', d: 'sf', e: 'wr', f: 'dg', g: 'fh',
    h: 'gj', i: 'uo', j: 'hk', k: 'jl', l: 'kj', m: 'nj', n: 'bm',
    o: 'ip', p: 'ol', q: 'wa', r: 'et', s: 'ad', t: 'ry', u: 'yi',
    v: 'cb', w: 'qe', x: 'zc', y: 'tu', z: 'ax'
  };

  var reducedMotionQuery = window.matchMedia
    ? window.matchMedia('(prefers-reduced-motion: reduce)')
    : null;

  function prefersReducedMotion() {
    return Boolean(reducedMotionQuery && reducedMotionQuery.matches);
  }

  function randomInt(min, max) {
    return min + Math.floor(Math.random() * (max - min + 1));
  }

  function randomChar(pool) {
    return pool.charAt(Math.floor(Math.random() * pool.length));
  }

  /* ==========================================================================
   * Theme Toggle (Dark / Light)
   * ========================================================================== */
  var themeToggleBtn = document.getElementById('theme-toggle');

  function getTheme() {
    return document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
  }

  function syncThemeButton(theme) {
    if (!themeToggleBtn) return;
    var isLight = theme === 'light';
    themeToggleBtn.textContent = 'mode: ' + theme;
    themeToggleBtn.setAttribute('aria-pressed', isLight ? 'true' : 'false');
    themeToggleBtn.setAttribute(
      'aria-label',
      isLight ? 'Switch to dark mode' : 'Switch to light mode'
    );
  }

  function applyTheme(theme, persist) {
    var next = theme === 'light' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    if (persist) {
      try {
        window.localStorage.setItem(THEME_KEY, next);
      } catch (err) {
        // Ignore storage errors in restricted browsing contexts.
      }
    }
    syncThemeButton(next);
    return next;
  }

  function toggleTheme() {
    return applyTheme(getTheme() === 'light' ? 'dark' : 'light', true);
  }

  syncThemeButton(getTheme());

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', function () {
      toggleTheme();
    });
  }

  /* ==========================================================================
   * Hero Title Random-Cadence Typewriter
   * ========================================================================== */
  var heroEl =
    document.getElementById('hero-title') ||
    document.querySelector('[data-typewriter]');

  function createTypewriter(el) {
    if (!el) {
      return {
        play: function () {},
        cancel: function () {}
      };
    }

    var target = (el.getAttribute('data-typewriter') || el.textContent || '').trim();
    if (!el.getAttribute('aria-label') && target) {
      el.setAttribute('aria-label', target);
    }

    var timerId = null;
    var runId = 0;

    function cancel() {
      runId += 1;
      if (timerId !== null) {
        window.clearTimeout(timerId);
        timerId = null;
      }
    }

    function pickTypoChar(expected) {
      var lower = expected.toLowerCase();
      var candidates = NEARBY_KEYS[lower];
      if (candidates && candidates.length) {
        return randomChar(candidates);
      }
      var fallback = 'etaoinshrdlu';
      var ch = randomChar(fallback);
      return ch === lower ? 'x' : ch;
    }

    function pickTypoIndices(text) {
      var eligible = [];
      for (var i = 2; i < text.length - 2; i += 1) {
        if (/^[a-z]$/.test(text.charAt(i))) {
          eligible.push(i);
        }
      }
      if (!eligible.length) return {};

      var desired = text.length >= 18 ? 2 : 1;
      var chosen = [];
      var attempts = 0;

      while (chosen.length < desired && attempts < 40) {
        attempts += 1;
        var candidate = eligible[Math.floor(Math.random() * eligible.length)];
        var tooClose = false;
        for (var j = 0; j < chosen.length; j += 1) {
          if (Math.abs(chosen[j] - candidate) < 5) {
            tooClose = true;
            break;
          }
        }
        if (!tooClose) {
          chosen.push(candidate);
        }
      }

      var map = {};
      for (var k = 0; k < chosen.length; k += 1) {
        map[chosen[k]] = true;
      }
      return map;
    }

    function buildSteps(text) {
      var typoMap = pickTypoIndices(text);
      var steps = [];
      var current = '';

      for (var i = 0; i < text.length; i += 1) {
        var ch = text.charAt(i);
        if (typoMap[i]) {
          var wrong = pickTypoChar(ch);
          steps.push({ text: current + wrong, delay: randomInt(115, 185) });
          steps.push({ text: current, delay: randomInt(65, 115) });
        }

        current += ch;
        var delay = randomInt(35, 115);
        if (ch === ' ') {
          delay += randomInt(35, 85);
        } else if (/[.,!?;:]/.test(ch)) {
          delay += randomInt(110, 190);
        }
        steps.push({ text: current, delay: delay });
      }

      return steps;
    }

    function play() {
      cancel();

      if (prefersReducedMotion() || !target) {
        el.textContent = target;
        return;
      }

      var currentRun = runId;
      var steps = buildSteps(target);
      var index = 0;

      var textNode = document.createTextNode('');
      var cursor = document.createElement('span');
      cursor.className = 'type-cursor';
      cursor.setAttribute('aria-hidden', 'true');

      el.textContent = '';
      el.appendChild(textNode);
      el.appendChild(cursor);

      function tick() {
        if (currentRun !== runId) return;
        if (index >= steps.length) {
          textNode.nodeValue = target;
          timerId = null;
          return;
        }

        var step = steps[index];
        index += 1;
        textNode.nodeValue = step.text;

        if (index < steps.length) {
          timerId = window.setTimeout(tick, step.delay);
        } else {
          timerId = null;
        }
      }

      timerId = window.setTimeout(tick, randomInt(80, 160));
    }

    return {
      play: play,
      cancel: cancel
    };
  }

  var heroTypewriter = createTypewriter(heroEl);
  heroTypewriter.play();

  /* ==========================================================================
   * Member Names Random Code-Char Scramble-Resolve
   * ========================================================================== */
  var scrambleNodes = Array.prototype.slice.call(
    document.querySelectorAll('[data-scramble], .member-name')
  );

  function createScrambler(el) {
    var target = (el.getAttribute('data-scramble') || el.textContent || '').trim();
    if (!el.getAttribute('aria-label') && target) {
      el.setAttribute('aria-label', target);
    }

    var rafId = null;
    var delayTimerId = null;
    var runId = 0;

    function cancel() {
      runId += 1;
      if (delayTimerId !== null) {
        window.clearTimeout(delayTimerId);
        delayTimerId = null;
      }
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      el.classList.remove('is-scrambling');
    }

    function startAnimation(currentRun) {
      if (currentRun !== runId) return;
      if (prefersReducedMotion() || !target) {
        el.textContent = target;
        el.classList.remove('is-scrambling');
        return;
      }

      var duration = randomInt(550, 800);
      var startTime = window.performance ? window.performance.now() : Date.now();
      var lastGlyphTime = 0;
      var cachedGlyphs = [];

      for (var g = 0; g < target.length; g += 1) {
        cachedGlyphs[g] = randomChar(SCRAMBLE_CHARS);
      }

      el.classList.add('is-scrambling');

      function frame(now) {
        if (currentRun !== runId) return;

        var elapsed = now - startTime;
        var progress = Math.min(1, elapsed / duration);
        var lockedCount = Math.floor(progress * target.length);
        var shouldRefreshGlyphs = now - lastGlyphTime >= 32;

        if (shouldRefreshGlyphs) {
          lastGlyphTime = now;
        }

        var output = '';
        for (var i = 0; i < target.length; i += 1) {
          var ch = target.charAt(i);
          if (i < lockedCount || ch === ' ') {
            output += ch;
          } else {
            if (shouldRefreshGlyphs) {
              cachedGlyphs[i] = randomChar(SCRAMBLE_CHARS);
            }
            output += cachedGlyphs[i];
          }
        }

        el.textContent = output;

        if (progress < 1) {
          rafId = window.requestAnimationFrame(frame);
        } else {
          el.textContent = target;
          el.classList.remove('is-scrambling');
          rafId = null;
        }
      }

      rafId = window.requestAnimationFrame(frame);
    }

    function play(delayMs) {
      cancel();

      if (prefersReducedMotion() || !target) {
        el.textContent = target;
        return;
      }

      var currentRun = runId;
      if (delayMs && delayMs > 0) {
        delayTimerId = window.setTimeout(function () {
          delayTimerId = null;
          startAnimation(currentRun);
        }, delayMs);
      } else {
        startAnimation(currentRun);
      }
    }

    return {
      el: el,
      play: play,
      cancel: cancel
    };
  }

  var scramblers = scrambleNodes.map(function (node) {
    var ctrl = createScrambler(node);

    node.addEventListener('mouseenter', function () {
      ctrl.play(0);
    });

    node.addEventListener('focus', function () {
      ctrl.play(0);
    });

    return ctrl;
  });

  if (scramblers.length) {
    if ('IntersectionObserver' in window && !prefersReducedMotion()) {
      var seenSet = new WeakSet();
      var observer = new window.IntersectionObserver(
        function (entries) {
          var visibleBatch = 0;
          for (var i = 0; i < entries.length; i += 1) {
            var entry = entries[i];
            if (!entry.isIntersecting || seenSet.has(entry.target)) continue;
            seenSet.add(entry.target);
            observer.unobserve(entry.target);

            for (var j = 0; j < scramblers.length; j += 1) {
              if (scramblers[j].el === entry.target) {
                scramblers[j].play(visibleBatch * 75);
                visibleBatch += 1;
                break;
              }
            }
          }
        },
        { threshold: 0.2 }
      );

      for (var s = 0; s < scramblers.length; s += 1) {
        observer.observe(scramblers[s].el);
      }
    } else if (!prefersReducedMotion()) {
      for (var k = 0; k < scramblers.length; k += 1) {
        scramblers[k].play(k * 75);
      }
    }
  }

  function replayAllAnimations() {
    heroTypewriter.play();
    for (var i = 0; i < scramblers.length; i += 1) {
      scramblers[i].play(i * 75);
    }
  }

  /* ==========================================================================
   * Interactive Terminal
   * ========================================================================== */
  var out = document.getElementById('out');
  var body = document.getElementById('body');
  var form = document.getElementById('form');
  var input = document.getElementById('cmd');
  var term = document.getElementById('term');

  if (out && body && form && input && term) {
    var history = [];
    var pos = 0;

    var commandNames = [
      'help',
      'whoami',
      'ls',
      'cat winnings.txt',
      'git log',
      'team',
      'theme',
      'replay',
      'gamble',
      'sudo',
      'clear'
    ];

    var cmds = {
      'help': 'commands: ' + commandNames.join(', '),
      'whoami': 'twatosphere',
      'ls': 'gambling-site/  project-02/  project-03/',
      'cat winnings.txt': '$0.00',
      'git log':
        'a3f9c1e fix: make it lose more\n' +
        '7b21d0a add feature nobody wanted\n' +
        '1c0ffee initial commit (it did not work)',
      'team':
        'KrazyPaan    Chief Vibes Officer\n' +
        'Cevvy        Head of Questionable Ideas\n' +
        'RedbowD      VP of Deploying on Fridays\n' +
        'Adam Potato  Random mfs\n' +
        'Feiko        Mr Money',
      'sudo': 'nice try.'
    };

    function print(text) {
      out.textContent += text + '\n';
      body.scrollTop = body.scrollHeight;
    }

    function longestCommonPrefix(list) {
      if (!list.length) return '';
      var prefix = list[0];
      for (var i = 1; i < list.length; i += 1) {
        while (list[i].indexOf(prefix) !== 0 && prefix.length > 0) {
          prefix = prefix.slice(0, -1);
        }
      }
      return prefix;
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

      if (cmd === 'clear') {
        out.textContent = '';
        return;
      }

      if (cmd === 'gamble') {
        print(
          Math.random() < 0.001
            ? 'You won. This is a bug, we are fixing it.'
            : 'You lost. Balance: $0.00'
        );
      } else if (cmd === 'theme') {
        var active = toggleTheme();
        print('theme: ' + active);
      } else if (cmd === 'replay') {
        replayAllAnimations();
        print(
          prefersReducedMotion()
            ? 'reduced motion enabled; final text shown immediately.'
            : 'replaying hero typewriter and member name scrambles.'
        );
      } else if (cmd === 'sudo' || cmd.indexOf('sudo ') === 0) {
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
      } else if (e.key === 'Tab') {
        var query = input.value.trim().toLowerCase();
        if (!query) return;

        var matches = commandNames.filter(function (name) {
          return name.indexOf(query) === 0;
        });

        if (matches.length === 1) {
          e.preventDefault();
          input.value = matches[0];
        } else if (matches.length > 1) {
          e.preventDefault();
          var common = longestCommonPrefix(matches);
          if (common.length > query.length) {
            input.value = common;
          } else {
            print('$ ' + input.value);
            print(matches.join('  '));
          }
        }
      }
    });

    body.addEventListener('click', function () {
      var selection = window.getSelection ? window.getSelection().toString() : '';
      if (selection === '') {
        input.focus();
      }
    });
  }
})();