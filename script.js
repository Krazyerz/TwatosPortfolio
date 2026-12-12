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
    // The visible text is the accessible name, so state is announced once
    // and the name always matches what sighted users see (WCAG 2.5.3).
    themeToggleBtn.textContent = 'mode: ' + theme;
    themeToggleBtn.hidden = false;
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
   * Sticky header height -> scroll offset (the header wraps on narrow screens)
   * ========================================================================== */
  var siteHeader = document.querySelector('.site-header');

  function syncHeaderHeight() {
    if (!siteHeader) return;
    document.documentElement.style.setProperty('--header-h', siteHeader.offsetHeight + 'px');
  }

  syncHeaderHeight();
  window.addEventListener('resize', syncHeaderHeight);
  if ('ResizeObserver' in window && siteHeader) {
    new ResizeObserver(syncHeaderHeight).observe(siteHeader);
  }

  /* ==========================================================================
   * Nav: mark the section currently in view (aria-current)
   * ========================================================================== */
  var spyTargets = Array.prototype.slice
    .call(document.querySelectorAll('.site-header nav a[href^="#"]'))
    .map(function (a) {
      return { link: a, section: document.getElementById(a.getAttribute('href').slice(1)) };
    })
    .filter(function (t) {
      return t.section;
    });
  var spyQueued = false;

  function updateNavSpy() {
    spyQueued = false;
    var current = null;
    var atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
    if (atBottom && spyTargets.length) {
      current = spyTargets[spyTargets.length - 1];
    } else {
      var line = window.innerHeight * 0.35;
      spyTargets.forEach(function (t) {
        if (t.section.getBoundingClientRect().top <= line) current = t;
      });
    }
    spyTargets.forEach(function (t) {
      if (t === current) t.link.setAttribute('aria-current', 'true');
      else t.link.removeAttribute('aria-current');
    });
  }

  function queueNavSpy() {
    if (spyQueued) return;
    spyQueued = true;
    window.requestAnimationFrame(updateNavSpy);
  }

  if (spyTargets.length) {
    window.addEventListener('scroll', queueNavSpy, { passive: true });
    window.addEventListener('resize', queueNavSpy);
    updateNavSpy();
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
        el.classList.add('is-ready');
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
      el.classList.add('is-ready');

      function tick() {
        if (currentRun !== runId) return;
        if (index >= steps.length) {
          textNode.nodeValue = target;
          timerId = null;
          cursor.classList.add('blink');
          return;
        }

        var step = steps[index];
        index += 1;
        textNode.nodeValue = step.text;

        if (index < steps.length) {
          timerId = window.setTimeout(tick, step.delay);
        } else {
          timerId = null;
          cursor.classList.add('blink');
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
    document.querySelectorAll('[data-scramble]')
  );

  function createScrambler(el) {
    var target = (el.getAttribute('data-scramble') || el.textContent || '').trim();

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

    // Listen on the whole name chip so the hover target is a bit more generous.
    // The animated text is aria-hidden; screen readers get the sr-only copy.
    var host = (node.closest && node.closest('.member-name')) || node;
    host.addEventListener('mouseenter', function () {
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
   * Contact: commission request (Gmail compose on desktop), copy address
   * ========================================================================== */
  var MAIL_TO = 'twatosterminal@gmail.com';
  var MAIL_SUBJECT = 'Commission request: build something dumb';
  var MAIL_BODY =
    'Hi Twatosphere,\n\n' +
    'I would like to commission something dumb.\n\n' +
    'What should we build:\n' +
    'Budget:\n' +
    'Deadline:\n';
  var mailBtn = document.getElementById('mail-btn');
  var mailAlt = document.getElementById('mail-alt');
  var copyBtn = document.getElementById('copy-mail');
  var copyStatus = document.getElementById('copy-status');
  var statusTimer = null;

  var mailtoUrl =
    'mailto:' + MAIL_TO +
    '?subject=' + encodeURIComponent(MAIL_SUBJECT) +
    '&body=' + encodeURIComponent(MAIL_BODY.replace(/\n/g, '\r\n'));
  var gmailUrl =
    'https://mail.google.com/mail/?view=cm&fs=1&to=' + encodeURIComponent(MAIL_TO) +
    '&su=' + encodeURIComponent(MAIL_SUBJECT) +
    '&body=' + encodeURIComponent(MAIL_BODY);

  function showCopyStatus(message) {
    if (!copyStatus) return;
    copyStatus.textContent = message;
    if (statusTimer !== null) window.clearTimeout(statusTimer);
    statusTimer = window.setTimeout(function () {
      copyStatus.textContent = '';
      statusTimer = null;
    }, 3000);
  }

  // Works on http:// and file:// previews, and when the Clipboard API is refused.
  function legacyCopy(text) {
    return new Promise(function (resolve, reject) {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '-1000px';
      ta.style.fontSize = '16px';
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try {
        ok = document.execCommand('copy');
      } catch (err) {
        ok = false;
      }
      document.body.removeChild(ta);
      if (ok) resolve();
      else reject(new Error('copy failed'));
    });
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText && window.isSecureContext) {
      return navigator.clipboard.writeText(text).catch(function () {
        return legacyCopy(text);
      });
    }
    return legacyCopy(text);
  }

  if (mailBtn) {
    mailBtn.href = mailtoUrl;
    // Desktop: open Gmail's compose window with the commission template filled in.
    // Touch devices and no-JS keep mailto:, which opens the phone's mail app.
    // "Use your own mail app" below is the escape hatch for Outlook / Apple Mail users.
    mailBtn.addEventListener('click', function (e) {
      if (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) return;
      e.preventDefault();
      var win = window.open(gmailUrl, '_blank');
      if (win) {
        win.opener = null;
      } else {
        window.location.href = mailtoUrl; // popup blocked: fall back to mailto:
      }
    });
  }

  if (mailAlt) {
    mailAlt.href = mailtoUrl;
    mailAlt.hidden = false;
  }

  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      copyText(MAIL_TO).then(
        function () {
          showCopyStatus('Address copied.');
        },
        function () {
          showCopyStatus('Copy failed. The address is ' + MAIL_TO + '.');
        }
      );
    });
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
    var cmdHistory = [];
    var pos = 0;
    var MAX_OUTPUT_NODES = 200;

    var commandNames = [
      'help',
      'whoami',
      'ls',
      'cat winnings.txt',
      'git log',
      'team',
      'theme',
      'replay',
      'socials',
      'contact',
      'tools',
      'hope',
      'gamble',
      'sudo',
      'clear'
    ];

    var LS_OUTPUT = 'twatos-tools/  hope-sphere/  project-03/';
    var LOG_LATEST = 'a3f9c1e fix: make it lose more';
    var LOG_ALL =
      LOG_LATEST + '\n' +
      '7b21d0a add feature nobody wanted\n' +
      '1c0ffee initial commit (it did not work)';

    var cmds = {
      'help': 'commands: ' + commandNames.join(', '),
      'whoami': 'twatosphere',
      'ls': LS_OUTPUT,
      'cat winnings.txt': '$0.00',
      'git log': LOG_ALL,
      'team':
        'KrazyPaan    Krazy enough to recruit random mfs.\n' +
        'Cevvy        Irrational Programmer\n' +
        'RedbowD      Wild anime foxgirl\n' +
        'Adam Potato  A human(?)\n' +
        'Feiko        selfish? are you sell fish?',
      'socials':
        'youtube  https://www.youtube.com/@twatossphere\n' +
        'tiktok   https://www.tiktok.com/@twatosterminal',
      'contact': MAIL_TO,
      'tools': 'pick one, use it, forget we existed: ' + 'https://ryyydevlog.github.io/Twatosphere-tool/',
      'hope': 'hope: 64% loaded. even dumb people can give you hope: ' + 'https://krazyerz.github.io/hope-sphere/',
      'sudo': 'nice try.'
    };

    // Variants of commands that appear in the hero transcript (or that people
    // naturally type) so that what visitors see on the page also works.
    var aliases = {
      'ls projects': 'ls',
      'ls projects/': 'ls',
      'ls ./projects': 'ls',
      'ls ./projects/': 'ls',
      'git log --oneline': 'git log',
      'git log --oneline -1': 'git log -1',
      'git log -1': 'git log -1',
      'git log -n 1': 'git log -1',
      'git log --oneline -n 1': 'git log -1'
    };
    cmds['git log -1'] = LOG_LATEST;

    // Append a new text node per line instead of rewriting out.textContent.
    // Rewriting replaces the whole node, which makes the aria-live region
    // re-announce the entire transcript on every command.
    var URL_PATTERN = /(https?:\/\/[^\s]+)/;

    // One <span> per line keeps the 200-line cap simple. With allowLinks, URLs in
    // our own command output become real links (never for text the visitor typed).
    function println(text, allowLinks, isCommand) {
      var line = document.createElement('span');
      if (isCommand) line.className = 'cmd';
      var parts = allowLinks ? (text + '\n').split(URL_PATTERN) : [text + '\n'];
      for (var i = 0; i < parts.length; i += 1) {
        if (!parts[i]) continue;
        if (allowLinks && i % 2 === 1) {
          var a = document.createElement('a');
          a.href = parts[i];
          a.textContent = parts[i];
          a.target = '_blank';
          a.rel = 'noopener noreferrer';
          line.appendChild(a);
        } else {
          line.appendChild(document.createTextNode(parts[i]));
        }
      }
      out.appendChild(line);
      while (out.childNodes.length > MAX_OUTPUT_NODES) {
        out.removeChild(out.firstChild);
      }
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
      if (Object.prototype.hasOwnProperty.call(aliases, cmd)) {
        cmd = aliases[cmd];
      }
      input.value = '';
      println('$ ' + raw, false, true);
      if (!raw) return;

      cmdHistory.push(raw);
      pos = cmdHistory.length;

      if (cmd === 'clear') {
        out.textContent = '';
        return;
      }

      if (cmd === 'gamble') {
        println(
          Math.random() < 0.001
            ? 'You won. This is a bug, we are fixing it.'
            : 'You lost. Balance: $0.00'
        );
      } else if (cmd === 'theme') {
        var active = toggleTheme();
        println('theme: ' + active);
      } else if (cmd === 'replay') {
        replayAllAnimations();
        println(
          prefersReducedMotion()
            ? 'reduced motion enabled; final text shown immediately.'
            : 'replaying hero typewriter and member name scrambles.'
        );
      } else if (cmd === 'sudo' || cmd.indexOf('sudo ') === 0) {
        println(cmds.sudo);
      } else if (Object.prototype.hasOwnProperty.call(cmds, cmd)) {
        println(cmds[cmd], true);
      } else {
        println('command not found: ' + raw + '. Try help.');
      }
    });

    input.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowUp' && cmdHistory.length) {
        e.preventDefault();
        pos = Math.max(0, pos - 1);
        input.value = cmdHistory[pos];
      } else if (e.key === 'ArrowDown' && cmdHistory.length) {
        e.preventDefault();
        pos = Math.min(cmdHistory.length, pos + 1);
        input.value = cmdHistory[pos] || '';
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
            println('$ ' + input.value, false, true);
            println(matches.join('  '));
          }
        }
      }
    });

    // "demo" links: prefill the command; focus it too unless that would pop up a phone keyboard.
    Array.prototype.forEach.call(document.querySelectorAll('[data-demo]'), function (link) {
      link.addEventListener('click', function () {
        if (!input.value) input.value = link.getAttribute('data-demo');
        var coarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
        // Fragment navigation clears focus, so focus once it has finished.
        if (!coarse) window.setTimeout(function () { input.focus({ preventScroll: true }); }, 0);
      });
    });

    body.addEventListener('click', function () {
      var selection = window.getSelection ? window.getSelection().toString() : '';
      if (selection === '') {
        input.focus();
      }
    });
  }
})();