/* Signal Timeline sample component, as embedded in the funding request deck (December 2026), slide 3.
   Copied verbatim from the deck (pack/timeline/timeline.js) for the weddings landing page, which loads it
   only when its "A gift from the venue" scene comes near. Do not edit by hand: replace it from the deck. */
    /* Signal Timeline · embeddable sample (stage + iPhone). Built by build.mjs from src/: do not edit by hand.

       var tl = SignalTimeline.mount(el, { theme: "dark" | "light", view: "stage" | "phone", animate: true | false });
       tl.play()     runs the animation from the start; returns a Promise that resolves when it has settled
       tl.settle()   jumps to the finished page, nothing in flight
       tl.destroy()  removes it
       The root carries data-m3-state (and data-timeline-state) = "playing" | "settled".

       design "m4" (default) is Master 4: its own template and its own logic class, both dropped in untouched
       from M4-Core.dc.html and run by a small interpreter in this file. design "m3" is the earlier hand port of
       M3-Core.dc.html. verify-source.mjs compares both with the designs' own renders. No dependencies, no
       network. See README.md. */
    (function (global) {
      'use strict';

      var FAMILY = 'Signal Timeline Geist';
      var STAGE_W = 1440, STAGE_H = 810;
      var PHONE_W = 418, PHONE_H = 868, SCREEN_H = 844, BAR_BOTTOM = 106;
      var DAY = 86400000;
      var uid = 0;

      /* ── Sample data ───────────────────────────────────────────────────────────
         The design's own "wedding" preset, with two changes asked for by the deck:
         the town placeholder is filled in, and every date (today included) moves
         forward by exactly 52 weeks so weekdays stay true. */
      var SHIFT_DAYS = 364;
      var TOWN = 'Adare';

      function pad(n) { return (n < 10 ? '0' : '') + n; }
      function isoShift(iso, days) {
        var a = String(iso).split('-').map(Number);
        var d = new Date(Date.UTC(a[0], a[1] - 1, a[2]) + days * DAY);
        return d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate());
      }
      function fixture(fx) {
        var sh = function (iso) { return isoShift(iso, fx.shiftDays); };
        var town = fx.town;
        return {
          today: sh('2026-07-16'), updated: sh('2026-07-15'), title: 'Mara & Finn', owner: 'Mara & Finn', initial: 'M', eyebrow: 'A shared wedding timeline',
          panelLabel: 'The wedding day', unitNoun: 'the wedding day', dayNoun: 'the wedding',
          after: { word: 'Married', l1: 'at The Orchard', l2: town },
          place: 'The Orchard · ' + town, address: 'The Orchard, ' + town, giftLead: 'Gifted by', giftName: 'The Orchard',
          eventTitle: 'Mara & Finn’s wedding', slug: 'mara-and-finn', countTo: 'final', progressNoun: 'milestones done',
          followers: 14, newsVerb: 'tick off a milestone', afterFollow: true,
          ms: [
            { title: 'We said yes', date: sh('2026-01-02') },
            { title: 'The Orchard booked', date: sh('2026-04-18') },
            { title: 'Menu tasting at The Orchard', short: 'Menu tasting', date: sh('2026-08-01') },
            { title: 'Invitations go out', date: sh('2026-08-08'), note: 'Keep an eye on your post.', shareCue: true },
            { title: 'Final dress fitting', date: sh('2026-08-22') },
            { title: 'Evening music chosen', date: sh('2026-08-29') },
            { title: 'RSVP deadline', date: sh('2026-09-05'), note: 'Reply using the card in your invitation.', forYou: true },
            { title: 'Venue walk-through', date: sh('2026-09-19') },
            { title: 'The wedding day', short: 'Wedding day', date: sh('2026-10-03'), time: '14:00', final: true }
          ]
        };
      }

      /* ── Logic: ported from the design's DCLogic.renderVals() ─────────────────── */
      var cv = null;
      function measure(text, size) {
        try {
          if (!cv) cv = document.createElement('canvas');
          var ctx = cv.getContext('2d');
          ctx.font = '600 ' + size + 'px "' + FAMILY + '", Geist, ui-sans-serif, system-ui, sans-serif';
          return ctx.measureText(text).width - 0.04 * size * Math.max(0, text.length - 1);
        } catch (e) { return text.length * 0.48 * size; }
      }
      function mask(email) {
        var at = String(email).indexOf('@');
        if (at < 1) return email;
        return email.charAt(0) + '•••' + email.slice(at);
      }

      function model(c) {
        var tagText = 'For you';
        var s = { follow: 'following', hint: mask('maeve.byrne@example.com'), email: '' };

        var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
        var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        var DY = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        var parse = function (str) { var a = String(str).split('-').map(Number); return Date.UTC(a[0], (a[1] || 1) - 1, a[2] || 1); };
        var parts = function (t) { var d = new Date(t); return { y: d.getUTCFullYear(), m: d.getUTCMonth(), d: d.getUTCDate(), w: d.getUTCDay() }; };
        var fLong = function (t) { var p = parts(t); return DAYS[p.w] + ' ' + p.d + ' ' + MONTHS[p.m] + ' ' + p.y; };
        var fMid = function (t) { var p = parts(t); return DAYS[p.w] + ' ' + p.d + ' ' + MON[p.m] + ' ' + p.y; };
        var fShortY = function (t) { var p = parts(t); return DY[p.w] + ' ' + p.d + ' ' + MON[p.m] + ' ' + p.y; };
        var fShort = function (t) { var p = parts(t); return DY[p.w] + ' ' + p.d + ' ' + MON[p.m]; };
        var fDm = function (t) { var p = parts(t); return p.d + ' ' + MON[p.m]; };
        var fDM = function (t) { var p = parts(t); return p.d + ' ' + MONTHS[p.m]; };
        var fTime = function (hm) { if (!hm) return ''; var a = hm.split(':').map(Number); var h = a[0]; var m = a[1] || 0; var h12 = h % 12 === 0 ? 12 : h % 12; return h12 + (m ? ':' + pad(m) : '') + (h < 12 ? 'am' : 'pm'); };

        var T = parse(c.today);
        var daysTo = function (t) { return Math.round((t - T) / DAY); };
        var ms = c.ms.map(function (m) { var o = {}; for (var k in m) o[k] = m[k]; o.t = parse(m.date); return o; }).sort(function (a, b) { return a.t - b.t; });
        ms.forEach(function (m, i) { m.i = i; m.done = m.t < T; });
        var N = ms.length;
        var last = N - 1;
        var flagged = -1;
        ms.forEach(function (m, i) { if (flagged < 0 && m.final) flagged = i; });
        var F = flagged > -1 ? flagged : last;
        var fin = ms[F];
        var doneCount = ms.filter(function (m) { return m.done; }).length;
        var nextIdx = -1;
        ms.forEach(function (m, i) { if (nextIdx < 0 && !m.done && m.i <= F) nextIdx = i; });
        var lastDone = -1;
        ms.forEach(function (m, i) { if (m.done) lastDone = i; });
        var after = fin.t < T;
        var many = N > 10;
        var finTime = fTime(fin.time);
        var timePlace = (finTime && !after ? finTime + ' · ' : '') + c.place;

        // Countdown
        var target = fin;
        var n = daysTo(target.t);
        var big, u1, u2, isWord = false;
        if (after) { isWord = true; big = c.after.word; u1 = c.after.l1; u2 = c.after.l2; }
        else if (n === 0) { isWord = true; big = 'Today'; u1 = 'is ' + c.unitNoun; u2 = ''; }
        else { big = String(n); u1 = n === 1 ? 'day until' : 'days until'; u2 = c.unitNoun; }
        var countSr = [big, u1, u2].filter(Boolean).join(' ') + '.';

        // Names: measured, never clipped
        var glue = function (x) { return x.replace(/ /g, ' '); };
        var sides = c.title.split(' & ');
        var titleNb = sides.length === 2 && sides.every(function (x) { return x.length <= 24; }) ? glue(sides[0]) + ' & ' + glue(sides[1]) : c.title;
        var w64 = measure(c.title, 64);
        var h1 = Math.floor(64 * Math.min(1, 860 / Math.max(1, w64)));
        var nameWrap = h1 < 40;
        if (nameWrap) h1 = 40;
        var heroTop = nameWrap ? 80 : 100;

        // Panel
        var dateCands = [[fLong(target.t), 32], [fLong(target.t), 28], [fLong(target.t), 26], [fMid(target.t), 32], [fShortY(target.t), 32]];
        var dc = null;
        dateCands.forEach(function (x) { if (!dc && measure(x[0], x[1]) * 0.985 <= 376) dc = x; });
        dc = dc || dateCands[4];
        var pct = N ? Math.round((doneCount / N) * 100) : 0;
        var progressText = doneCount + ' of ' + N + ' ' + c.progressNoun;

        // Email rules
        var reminders = [];
        ms.forEach(function (m) { if (m.forYou && !m.done) reminders.push({ t: m.t - 7 * DAY, what: m.title + ' reminder' }); });
        [[30, 'One month to go'], [7, 'One week to go'], [1, 'One day to go']].forEach(function (r) { reminders.push({ t: fin.t - r[0] * DAY, what: r[1] }); });
        var upcomingReminders = reminders.filter(function (r) { return r.t >= T; }).sort(function (a, b) { return a.t - b.t; });
        var nextRem = upcomingReminders[0];
        var finalLeft = [[30, 'a month'], [7, 'a week'], [1, 'a day']].filter(function (r) { return fin.t - r[0] * DAY >= T; }).map(function (r) { return r[1]; });
        var listJoin = function (a) { return a.length <= 1 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; };
        var hasForYouLeft = ms.some(function (m) { return m.forYou && m.t - 7 * DAY >= T; });
        var followBits = ['news when ' + c.owner + ' ' + (c.newsVerb || 'tick off a milestone')];
        if (hasForYouLeft) followBits.push('a reminder a week before anything you need to do');
        if (finalLeft.length) followBits.push((finalLeft.length === 1 ? 'a reminder ' : 'reminders ') + listJoin(finalLeft) + ' before ' + c.unitNoun);
        var followingLine = after ? 'After that, nothing else.' : 'Then ' + listJoin(followBits) + '.';
        var remWhen = function (r) { return r.t === T ? 'today' : fShort(r.t); };
        var nextEmailGuest = (after && c.afterFollow) ? 'Next email: when the photos are up.' : nextRem ? 'Next email: ' + nextRem.what + ', ' + remWhen(nextRem) + '.' : 'No more emails are scheduled.';

        // Horizontal timeline (stage)
        var L = 64, R = 1376;
        var xs = N >= 2 ? ms.map(function (m, i) { return 78 + (i * 1284) / (N - 1); }) : [720];
        var spacing = N > 1 ? xs[1] - xs[0] : 300;
        var step = many ? 2 : 1;
        var lw = many ? Math.min(150, Math.floor(spacing * 2 - 12)) : Math.min(150, Math.floor(spacing - 10));
        var box = function (i) {
          var a = xs[i] - lw / 2, b = xs[i] + lw / 2, align = 'center';
          if (a < L) { a = L; b = L + lw; align = 'left'; }
          if (b > R) { b = R; a = R - lw; align = 'right'; }
          if (i - step < 0 && i + step <= last) b = Math.min(b, xs[i + step] - lw / 2 - 8);
          if (i + step > last && i - step >= 0) a = Math.max(a, xs[i - step] + lw / 2 + 8);
          return { a: a, b: b, align: align };
        };
        var rowOfNode = function (i) { return many ? i % 2 : 0; };
        var statusOf = function (m) { return m.done ? (m.forYou ? 'Passed' : 'Done') : m.t === T ? 'Today' : m.i === nextIdx ? 'Next' : 'Upcoming'; };
        var srOf = function (m) {
          var d = daysTo(m.t);
          var rel = !m.done && d > 0 ? (d === 1 ? ', tomorrow' : ', in ' + d + ' days') : '';
          return statusOf(m) + (m.forYou && !m.done ? ', for you' : '') + rel + ': ' + m.title + ', ' + fLong(m.t) + (m.note && !m.done ? '. ' + m.note : '') + (m.i === F ? ' (final milestone)' : '');
        };
        var finalBase = 'display: flex; align-items: center; justify-content: center; width: 29px; height: 29px; border-radius: 50%; ';
        var finalLook = after ? finalBase + 'border: 1px solid var(--ink); background: var(--ink); color: var(--bg)'
          : nextIdx === F ? finalBase + 'border: 1px solid var(--accent); background: var(--accent-soft); color: var(--accent)'
          : finalBase + 'border: 1px solid var(--edge); background: var(--bg); color: var(--ink)';
        var todoLook = function (m) { return m.forYou ? 'width: 15px; height: 15px; border-radius: 50%; border: 2px solid var(--ink); background: var(--bg)' : 'width: 14px; height: 14px; border-radius: 50%; border: 1.4px solid var(--edge); background: var(--bg)'; };
        var flagW = function (t) { return Math.ceil(measure(t, 12) * 1.08) + 2; };
        var wraps = function (m, i) { var t = m.short || m.title; var b = box(i); var strongL = i === nextIdx || i === F || (m.forYou && !m.done); return (measure(t, 13) + 0.52 * Math.max(0, t.length - 1)) * (strongL ? 1 : 0.95) > (b.b - b.a); };
        var anyWrap = !many && ms.some(function (m, i) { return wraps(m, i); });
        var nodes = ms.map(function (m, i) {
          var bx = box(i);
          var isFinal = i === F;
          var isNext = i === nextIdx;
          var fyFlag = !!m.forYou && !m.done && !isNext;
          var strong = isNext || isFinal || (m.forYou && !m.done) || (many && !!m.key && !m.done);
          var flag = isNext ? (m.t === T ? 'Today' : 'Next') : tagText;
          var fw = flagW(flag);
          var fx = Math.max(L, Math.min(R - fw, xs[i] - fw / 2));
          return {
            x: xs[i],
            liStyle: 'position: absolute; left: ' + (xs[i] - 15) + 'px; top: 0; width: 30px; height: 150px',
            sr: srOf(m),
            hasFlag: (isNext && (!after || i > F)) || fyFlag,
            flag: flag, fyFlag: fyFlag,
            flagStyle: 'position: absolute; left: ' + (fx - xs[i] + 15) + 'px; top: 8px; width: ' + fw + 'px; text-align: center; font-size: 12px; line-height: 14px; font-weight: 500; white-space: nowrap; color: ' + (isNext ? 'var(--accent)' : 'var(--ink)'),
            isDone: !isFinal && m.done && !m.forYou, isPassed: !isFinal && m.done && !!m.forYou, isNextDot: !isFinal && isNext, isTodo: !isFinal && !m.done && !isNext,
            todoStyle: todoLook(m),
            isFinal: isFinal, finalStyle: finalLook, finalPulse: !after && nextIdx === F,
            labelStyle: 'position: absolute; top: ' + (65 + rowOfNode(i) * 34) + 'px; left: ' + (bx.a - xs[i] + 15) + 'px; width: ' + (bx.b - bx.a) + 'px; text-align: ' + bx.align,
            title: m.short || m.title, date: fDm(m.t),
            titleStyle: (many ? 'display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; ' : 'display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; text-wrap: balance; ' + (anyWrap ? 'height: 32px; ' : '')) + 'font-size: 13px; line-height: 16px; font-weight: ' + (strong ? 600 : 400) + '; color: ' + (isNext ? 'var(--accent)' : m.done && !isFinal ? 'var(--ink-2)' : 'var(--ink)')
          };
        });
        var railStyle = 'position: absolute; left: ' + xs[0] + 'px; top: 44.5px; width: ' + Math.max(0, xs[last] - xs[0]) + 'px; height: 1px; background: var(--line)';
        var doneEnd = lastDone > 0 ? xs[lastDone] : -1;
        var hasDoneRail = doneEnd > xs[0];
        var doneRailStyle = 'position: absolute; left: ' + xs[0] + 'px; top: 44px; width: ' + Math.max(0, doneEnd - xs[0]) + 'px; height: 2px; border-radius: 1px; background: var(--ink-3)';

        // Month line (stage): generated from the dates
        var marks = [];
        ms.forEach(function (m, i) {
          var p = parts(m.t);
          var q = i > 0 ? parts(ms[i - 1].t) : null;
          if (!q || q.m !== p.m || q.y !== p.y) marks.push({ i: i, m: p.m, y: p.y });
        });
        var kept = [];
        marks.forEach(function (k, j) {
          var prev = kept[kept.length - 1];
          k.text = MON[k.m].toUpperCase() + (j > 0 && marks[j - 1].y !== k.y ? ' ’' + String(k.y).slice(2) : '');
          k.w = k.text.length * 8.2 + 2;
          k.left = Math.max(L, Math.min(R - k.w, xs[k.i] - k.w / 2));
          if (!prev || k.left >= prev.left + prev.w + 12) kept.push(k);
        });
        // The source also works out where a rule between two month names would start and end, but
        // pushes nothing: its month line is names only. So there is nothing to port for the rules.
        var monthMarks = (many || anyWrap) ? [] : kept.map(function (k) { return { text: k.text, style: 'position: absolute; left: ' + k.left + 'px; top: ' + (many ? 139 : 131) + 'px; width: ' + k.w + 'px; text-align: center; font-size: 10px; line-height: 12px; font-weight: 600; letter-spacing: 0.14em; white-space: nowrap; color: var(--ink-3)' }; });

        // Coming up (stage)
        var upList = ms.filter(function (m) { return !m.done && m.i < F; });
        var fy = null;
        upList.forEach(function (m) { if (!fy && m.forYou) fy = m; });
        var need = Math.min(upList.length, 1 + (fy && upList[0] !== fy ? 1 : 0));
        var maxRows = Math.max(need, 3);
        var pick = upList.slice(0, maxRows);
        if (fy && pick.length === maxRows && pick.indexOf(fy) === -1) pick[maxRows - 1] = fy;
        var tagStyle = 'flex: none; display: inline-flex; align-items: center; height: 20px; padding: 0 8px; border: 1px solid var(--ink-3); border-radius: 999px; color: var(--ink); font-size: 11px; line-height: 14px; font-weight: 600; letter-spacing: 0.02em';
        var rowOf = function (m) {
          var d = daysTo(m.t);
          var isNext = m.i === nextIdx;
          var strong = isNext || !!m.forYou || m.i === F;
          return {
            num: d === 0 ? 'Today' : String(d), unit: d === 0 ? '' : d === 1 ? 'day' : 'days',
            numStyle: 'font-size: ' + (d === 0 ? 20 : 22) + 'px; line-height: 26px; font-weight: 400; letter-spacing: -0.035em; color: ' + (isNext ? 'var(--accent)' : 'var(--ink)'),
            title: m.title,
            titleStyle: 'min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 14.5px; line-height: 18px; letter-spacing: -0.01em; font-weight: ' + (strong ? 600 : 400) + '; color: ' + (isNext ? 'var(--accent)' : 'var(--ink)'),
            showNextWord: isNext && d !== 0, forYou: !!m.forYou, tagStyle: tagStyle, tagText: tagText,
            hasNote: !!m.note, note: m.note || '',
            noteStyle: 'display: block; margin-top: 2px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 12.5px; line-height: 16px; color: ' + (m.forYou ? 'var(--ink)' : 'var(--ink-2)'),
            date: fShort(m.t), dateLong: fLong(m.t)
          };
        };
        var rows = after ? [] : pick.map(rowOf);
        var toGo = upList.length;
        var upMeta = after ? '' : !toGo ? 'Nothing else before ' + c.unitNoun : toGo > rows.length ? toGo + ' to go before ' + c.unitNoun : '';

        // Updated: only a real edit date, hidden when stale
        var upd = parse(c.updated);
        var hasUpdated = upd <= T && T - upd <= 60 * DAY;

        // The phone's vertical timeline: the same milestones, statuses and words
        var vrows = ms.map(function (m, i) {
          var d = daysTo(m.t);
          var p = parts(m.t);
          var q = i > 0 ? parts(ms[i - 1].t) : null;
          var gap = [];
          if (q) {
            var mm = q.m + 1, yy = q.y;
            if (mm > 11) { mm = 0; yy += 1; }
            while (gap.length < 4 && (yy < p.y || (yy === p.y && mm < p.m))) { gap.push({ text: MON[mm].toUpperCase(), past: Date.UTC(yy, mm, 1) <= T }); mm += 1; if (mm > 11) { mm = 0; yy += 1; } }
          }
          var isFinal = i === F, isNext = i === nextIdx;
          return {
            i: i, title: m.title, sr: srOf(m), done: m.done, passed: m.done && !!m.forYou, isNext: isNext, isFinal: isFinal,
            forYou: !m.done && !!m.forYou, strong: isNext || isFinal || (m.forYou && !m.done),
            date: fShort(m.t) + (isFinal && finTime ? ' · ' + finTime : ''), days: d,
            word: d === 0 ? 'Today' : 'Next', note: m.done ? '' : (m.note || ''),
            mon: (!q || q.m !== p.m || q.y !== p.y) ? MON[p.m].toUpperCase() : '', gap: gap
          };
        });
        // today sits on the rail between the last milestone behind it and the first one ahead
        var todayBefore = -1;
        ms.forEach(function (m, i) { if (todayBefore < 0 && m.t > T) todayBefore = i; });
        if (todayBefore < 1) todayBefore = -1;

        return {
          eyebrow: c.eyebrow, title: titleNb, titleRaw: c.title, titleLong: c.title.length > 22,
          heroStyle: 'position: absolute; left: 64px; top: ' + heroTop + 'px; width: 880px',
          h1Style: nameWrap
            ? 'margin: 12px 0 0; font-size: 40px; line-height: 44px; font-weight: 600; letter-spacing: -0.035em; text-wrap: balance; color: var(--ink)'
            : 'margin: 12px 0 0; min-height: 64px; font-size: ' + h1 + 'px; line-height: 64px; font-weight: 600; letter-spacing: -0.042em; white-space: nowrap; color: var(--ink)',
          big: big, unit1: u1, unit2: u2, countSr: countSr, isWord: isWord, days: n,
          bigStyle: 'display: block; margin-left: ' + (isWord ? -3 : -5) + 'px; height: 152px; font-size: ' + (isWord ? 168 : 200) + 'px; line-height: 152px; font-weight: 600; letter-spacing: -0.065em; white-space: nowrap; color: var(--ink)',
          panelLabel: c.panelLabel, panelDate: dc[0], panelLong: fLong(target.t),
          panelDateStyle: 'margin: 10px 0 0; height: 40px; font-size: ' + dc[1] + 'px; line-height: 40px; font-weight: 600; letter-spacing: -0.035em; white-space: nowrap; color: var(--ink)',
          panelTimePlace: timePlace, hasPanelTimePlace: !after && !!timePlace, timeText: finTime, placeText: c.place,
          showProgress: !after, progressText: progressText, progressShort: doneCount + ' of ' + N + ' done', progressNoun: c.progressNoun, total: N, doneCount: doneCount, pct: pct,
          barStyle: 'position: absolute; left: 0; top: 0; bottom: 0; width: ' + pct + '%; border-radius: 2px; background: var(--ink)',
          showCal: !after, calLabel: 'Add to my calendar',
          nodes: nodes, railStyle: railStyle, hasDoneRail: hasDoneRail, doneRailStyle: doneRailStyle, monthMarks: monthMarks,
          rows: rows, upHeading: 'Coming up', upMeta: upMeta,
          sideHeading: 'Follow along', followName: s.hint, nextEmailGuest: nextEmailGuest, followingLine: followingLine,
          giftLead: c.giftLead, giftName: c.giftName, hasGift: !!c.giftName,
          hasUpdated: hasUpdated, updated: fDM(upd),
          vrows: vrows, todayBefore: todayBefore, todayText: fShort(T), nextIdx: nextIdx, lastDone: lastDone, finalIdx: F,
          facts: { today: c.today, updated: c.updated, dates: ms.map(function (m) { return { title: m.title, date: m.date, label: fShort(m.t) + ' ' + parts(m.t).y, days: daysTo(m.t) }; }) }
        };
      }

      /* ── Markup ─────────────────────────────────────────────────────────────── */
      function esc(x) { return String(x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
      var ICON = {
        share: function (px) { return '<svg width="' + px + '" height="' + px + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12"></path><path d="M7.5 7.5L12 3l4.5 4.5"></path><path d="M8 11H6a1.5 1.5 0 0 0-1.5 1.5v7A1.5 1.5 0 0 0 6 21h12a1.5 1.5 0 0 0 1.5-1.5v-7A1.5 1.5 0 0 0 18 11h-2"></path></svg>'; },
        cal: function (px) { return '<svg width="' + px + '" height="' + px + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15.5" rx="2.5"></rect><path d="M3.5 10h17"></path><path d="M8 3v4"></path><path d="M16 3v4"></path></svg>'; },
        tick: '<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"></path></svg>',
        flag: '<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 21V3.5"></path><path d="M5 4h13l-3 4.5 3 4.5H5z"></path></svg>',
        pin: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0C18.5 15.4 12 21 12 21z"></path><circle cx="12" cy="10" r="2.4"></circle></svg>'
      };
      var LABEL = 'margin: 0; font-size: 11px; line-height: 14px; font-weight: 600; letter-spacing: 0.16em; text-transform: uppercase; color: var(--ink-2)';

      // The stage: M3-Core.dc.html's template for this state, tags and inline styles kept as written.
      function stageHTML(v, id) {
        var h = '<div class="sr" role="status" aria-live="polite"></div>';
        h += '<header style="position: absolute; left: 64px; top: 0; width: 1312px; height: 64px; display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid var(--line)">';
        h += '<a aria-label="Signal Timeline" style="font-size: 19px; line-height: 24px; font-weight: 600; letter-spacing: -0.045em; color: var(--ink)">timeline<span style="color: var(--accent)">.</span></a>';
        h += '<div style="display: flex; align-items: center"><div style="position: relative">';
        h += '<button type="button" class="btn-outline" style="display: inline-flex; align-items: center; gap: 10px; height: 38px; padding: 0 18px 0 16px; border: 1px solid var(--edge-soft); border-radius: 999px; font-size: 13px; line-height: 18px; cursor: pointer">' + ICON.share(15) + 'Share this timeline</button>';
        h += '</div></div></header>';

        // hero
        h += '<main>';
        h += '<div style="' + v.heroStyle + '">';
        h += '<p data-a="eyebrow" style="' + LABEL + '">' + esc(v.eyebrow) + '</p>';
        h += '<h1 data-a="title" style="' + v.h1Style + '">' + esc(v.title) + '</h1>';
        h += '<p style="display: flex; align-items: flex-end; gap: 17px; margin: 14px 0 0">';
        h += '<span class="sr">' + esc(v.countSr) + '</span>';
        h += '<span aria-hidden="true" data-a="big" style="' + v.bigStyle + '">' + esc(v.big) + '</span>';
        h += '<span aria-hidden="true" data-a="unit" style="display: block; padding-bottom: 2px; font-size: 26px; line-height: 1.16; letter-spacing: -0.02em; white-space: nowrap; color: var(--ink)"><span style="display: block">' + esc(v.unit1) + '</span><span style="display: block">' + esc(v.unit2) + '</span></span>';
        h += '</p></div>';

        // the day
        h += '<section aria-labelledby="m3-day-h-' + id + '" style="position: absolute; left: 996px; bottom: 456px; width: 380px">';
        h += '<h2 id="m3-day-h-' + id + '" data-a="panel" style="' + LABEL + '">' + esc(v.panelLabel) + '</h2>';
        h += '<p data-a="panel" style="' + v.panelDateStyle + '">' + esc(v.panelDate) + '</p>';
        if (v.hasPanelTimePlace) h += '<p data-a="panel" style="margin: 4px 0 0; font-size: 15px; line-height: 22px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; color: var(--ink-2)">' + esc(v.panelTimePlace) + '</p>';
        if (v.showProgress) {
          h += '<p aria-hidden="true" data-a="panel" data-b="progress-text" style="margin: 16px 0 0; font-size: 13px; line-height: 18px; color: var(--ink-2)">' + esc(v.progressText) + '</p>';
          h += '<div role="progressbar" data-a="panel" aria-label="Milestones done" aria-valuemin="0" aria-valuemax="' + v.total + '" aria-valuenow="' + v.doneCount + '" aria-valuetext="' + esc(v.progressText) + '" style="position: relative; height: 4px; margin-top: 8px; border-radius: 2px; background: var(--track); overflow: hidden"><span class="fc-fill" data-a="bar" style="' + v.barStyle + '"></span></div>';
        }
        if (v.showCal) {
          h += '<div data-a="panel" style="position: relative; margin-top: 20px">';
          h += '<button type="button" class="btn-solid" style="display: inline-flex; align-items: center; gap: 11px; height: 46px; padding: 0 22px 0 20px; border: 1px solid transparent; border-radius: 999px; background: var(--btn); color: var(--btn-fg); font-size: 14px; line-height: 20px; font-weight: 600; white-space: nowrap; cursor: pointer">' + ICON.cal(15) + esc(v.calLabel) + '</button>';
          h += '</div>';
        }
        h += '</section>';

        // timeline
        h += '<section aria-labelledby="m3-tl-h-' + id + '" style="position: absolute; left: 0; top: 380px; width: 1440px; height: 150px">';
        h += '<h2 id="m3-tl-h-' + id + '" class="sr">Timeline</h2>';
        h += '<div aria-hidden="true" class="fc-line" data-a="rail" style="' + v.railStyle + '"></div>';
        if (v.hasDoneRail) h += '<div aria-hidden="true" class="fc-line" data-a="donerail" style="' + v.doneRailStyle + '"></div>';
        h += '<ol style="margin: 0; padding: 0; list-style: none">';
        var ghost = '<span class="tl-ghost" data-a="ghost" style="position: absolute; left: 8px; top: 8px; width: 14px; height: 14px; border-radius: 50%; border: 1.4px solid var(--edge); background: var(--bg)"></span>';
        v.nodes.forEach(function (n, k) {
          h += '<li data-a="node" data-k="' + k + '" style="' + n.liStyle + '">';
          h += '<span class="sr">' + esc(n.sr) + '</span>';
          if (n.hasFlag) h += '<span aria-hidden="true" data-a="flag" style="' + n.flagStyle + '">' + esc(n.flag) + '</span>';
          h += '<span class="node" aria-hidden="true" style="position: absolute; left: 0; top: 30px; width: 30px; height: 30px; display: flex; align-items: center; justify-content: center">';
          if (n.isDone || n.isPassed || n.isNextDot) h += ghost;
          if (n.isDone) h += '<span class="fc-fill" data-a="mark" style="display: flex; align-items: center; justify-content: center; width: 19px; height: 19px; border-radius: 50%; background: var(--ink); color: var(--bg)">' + ICON.tick + '</span>';
          if (n.isPassed) h += '<span data-a="mark" style="display: flex; align-items: center; justify-content: center; width: 19px; height: 19px; border-radius: 50%; border: 2px solid var(--ink-3); background: var(--bg)"><span class="fc-dash" style="width: 7px; height: 2px; border-radius: 1px; background: var(--ink-3)"></span></span>';
          if (n.isNextDot) h += '<span data-a="mark" data-b="pulse" style="display: flex; align-items: center; justify-content: center; width: 26px; height: 26px; border-radius: 50%; background: var(--accent-soft)"><span class="fc-next" style="width: 12px; height: 12px; border-radius: 50%; background: var(--accent)"></span></span>';
          if (n.isTodo) h += '<span data-a="mark" style="' + n.todoStyle + '"></span>';
          if (n.isFinal) h += '<span data-a="mark"' + (n.finalPulse ? ' data-b="pulse"' : '') + ' style="' + n.finalStyle + '">' + ICON.flag + '</span>';
          h += '</span>';
          h += '<span aria-hidden="true" data-a="label" style="' + n.labelStyle + '"><span style="' + n.titleStyle + '">' + esc(n.title) + '</span><span style="display: block; margin-top: 5px; font-size: 12px; line-height: 14px; color: var(--ink-3)">' + esc(n.date) + '</span></span>';
          h += '</li>';
        });
        h += '</ol><div aria-hidden="true">';
        v.monthMarks.forEach(function (m) { h += '<span data-a="month" style="' + m.style + '">' + esc(m.text) + '</span>'; });
        h += '</div></section>';

        // coming up
        h += '<section aria-labelledby="m3-up-h-' + id + '" style="position: absolute; left: 64px; top: 552px; width: 860px">';
        h += '<div data-a="uphead" style="display: flex; justify-content: space-between; align-items: baseline; height: 18px">';
        h += '<h2 id="m3-up-h-' + id + '" style="' + LABEL + '">' + esc(v.upHeading) + '</h2>';
        h += '<div style="display: flex; align-items: baseline; gap: 16px"><p style="margin: 0; font-size: 12px; line-height: 16px; color: var(--ink-3)">' + esc(v.upMeta) + '</p></div></div>';
        if (v.rows.length) {
          h += '<ul style="margin: 14px 0 0; padding: 0; list-style: none">';
          v.rows.forEach(function (r) {
            h += '<li data-a="row" style="display: grid; grid-template-columns: 96px minmax(0, 1fr) auto; align-items: center; column-gap: 12px; height: 52px; border-top: 1px solid var(--line)">';
            h += '<span style="display: flex; align-items: baseline; gap: 5px"><span style="' + r.numStyle + '">' + esc(r.num) + '</span><span style="font-size: 12px; line-height: 16px; color: var(--ink-3)">' + esc(r.unit) + '</span></span>';
            h += '<span style="min-width: 0"><span style="display: flex; align-items: center; gap: 10px; min-width: 0"><span style="' + r.titleStyle + '">' + esc(r.title) + '</span>';
            if (r.showNextWord) h += '<span style="flex: none; font-size: 11px; line-height: 14px; font-weight: 600; letter-spacing: 0.02em; color: var(--accent)">Next</span>';
            if (r.forYou) h += '<span style="' + r.tagStyle + '">' + esc(r.tagText) + '</span>';
            h += '</span>';
            if (r.hasNote) h += '<span style="' + r.noteStyle + '">' + esc(r.note) + '</span>';
            h += '</span>';
            h += '<span style="font-size: 12.5px; line-height: 16px; color: var(--ink-3); white-space: nowrap"><span class="sr">' + esc(r.dateLong) + '</span><span aria-hidden="true">' + esc(r.date) + '</span></span>';
            h += '</li>';
          });
          h += '</ul>';
        }
        h += '</section>';

        // follow along: the "following" state
        var pill = '<div data-a="pill" style="display: flex; align-items: center; gap: 12px; height: 46px; margin-top: 14px; padding: 0 5px 0 14px; border-radius: 999px; background: var(--chip)">'
          + '<span data-a="check" style="flex: none; display: flex; align-items: center; justify-content: center; width: 20px; height: 20px; border-radius: 50%; background: var(--ink); color: var(--bg)">' + ICON.tick + '</span>'
          + '<span data-a="following" style="flex: 1 1 auto; min-width: 0; font-size: 14px; line-height: 18px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; color: var(--ink)">Following as <span style="font-weight: 600">' + esc(v.followName) + '</span></span>'
          + '<button type="button" class="btn-ghost" data-a="unfollow" style="flex: none; height: 36px; padding: 0 14px; border: 0; border-radius: 999px; font-size: 13px; line-height: 18px; color: var(--ink-2); cursor: pointer">Unfollow</button>'
          + '</div>';
        h += '<section aria-labelledby="m3-side-h-' + id + '" style="position: absolute; left: 996px; top: 552px; width: 380px">';
        h += '<h2 id="m3-side-h-' + id + '" data-a="sidehead" style="margin: 0; height: 18px; font-size: 11px; line-height: 14px; font-weight: 600; letter-spacing: 0.16em; text-transform: uppercase; color: var(--ink-2)">' + esc(v.sideHeading) + '</h2>';
        h += pill;
        h += '<p data-a="sideline" style="margin: 12px 0 0; font-size: 14px; line-height: 20px; color: var(--ink)">' + esc(v.nextEmailGuest) + '</p>';
        h += '<p data-a="sideline" style="margin: 6px 0 0; font-size: 12.5px; line-height: 17px; color: var(--ink-3)">' + esc(v.followingLine) + '</p>';
        h += '</section>';
        h += '</main>';

        // footer
        h += '<footer style="position: absolute; left: 64px; top: 752px; width: 1312px; height: 58px; display: flex; align-items: center; justify-content: space-between; border-top: 1px solid var(--line); font-size: 12.5px; line-height: 18px; color: var(--ink-2)">';
        h += '<p style="margin: 0; display: flex; align-items: baseline; gap: 10px">';
        if (v.hasGift) h += '<span>' + esc(v.giftLead) + ' <a style="font-weight: 600; color: var(--ink)">' + esc(v.giftName) + '</a></span>';
        h += '</p>';
        h += '<p style="display: flex; align-items: baseline; gap: 10px; margin: 0">';
        // two text nodes, as the design's runtime writes them, so the digits land on the same sub-pixel
        if (v.hasUpdated) h += '<span>Updated <\!---->' + esc(v.updated) + '</span><span aria-hidden="true" style="color: var(--ink-3)">·</span>';
        h += '<a style="display: inline-flex; align-items: baseline; gap: 5px; color: var(--ink-2)">Made with <span style="font-size: 14px; font-weight: 600; letter-spacing: -0.04em; color: var(--ink)">signal<span style="color: var(--accent)">.</span></span></a></p>';
        h += '</footer>';
        return h;
      }

      // The phone: the same page and words, laid out again for a thumb.
      // The device: drawn in CSS only. Shared by every phone.
      var DEVICE_OPEN = '<div class="ph-device"><span class="ph-key ph-key-a" aria-hidden="true"></span><span class="ph-key ph-key-b" aria-hidden="true"></span><span class="ph-key ph-key-c" aria-hidden="true"></span><span class="ph-key ph-key-d" aria-hidden="true"></span><div class="ph-band"></div><div class="ph-bezel"></div><div class="ph-screen">';
      var DEVICE_STATUS = '<div class="ph-status" aria-hidden="true"><span class="ph-time">9:41</span><span class="ph-sys"><span class="ph-signal"><i></i><i></i><i></i><i></i></span><span class="ph-wifi"></span><span class="ph-batt"><i></i></span></span></div>';
      var DEVICE_CLOSE = '<span class="ph-home" aria-hidden="true"></span><span class="ph-island" aria-hidden="true"></span></div></div>';
      var BREAK_MARK = '<svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" aria-hidden="true"><path d="M2 9L5 1"></path><path d="M5 9L8 1"></path></svg>';

      // The redesigned phone page. `v.lang` is "m3" or "m4": the same layout in either design's words and marks.
      function phoneHTML(v, id) {
        var m4 = v.lang === 'm4';
        var h = DEVICE_OPEN;

        h += '<div class="ph-view"><div class="ph-content">';
        // hero
        h += '<div class="ph-hero">';
        h += '<p class="ph-eyebrow" data-a="hero">' + esc(v.eyebrow) + '</p>';
        h += '<h1 class="ph-h1' + (v.titleLong ? ' is-long' : '') + '" data-a="hero">' + esc(v.title) + '</h1>';
        h += '<p class="ph-count" data-a="hero"><span class="sr">' + esc(v.countSr) + '</span><span class="ph-big' + (v.isWord ? ' is-word' : '') + '" aria-hidden="true" data-a="big">' + esc(v.big) + '</span><span class="ph-unit" aria-hidden="true" data-a="unit"><span>' + esc(v.unit1) + '</span><span>' + esc(v.unit2) + '</span></span></p>';
        h += '<p class="ph-when" data-a="hero"><b>' + esc(v.panelLong) + '</b>' + (v.timeText ? '<span aria-hidden="true"> · </span><span class="sr">, </span>' + esc(v.timeText) : '') + '</p>';
        h += '<a class="ph-place link" data-a="hero">' + ICON.pin + esc(v.placeText) + '</a>';
        h += '</div>';

        // milestones
        h += '<section class="ph-sec" aria-labelledby="ph-tl-h-' + id + '">';
        h += '<div class="ph-sec-head" data-a="sechead"><h2 class="ph-eyebrow" id="ph-tl-h-' + id + '">' + esc(v.listHeading || 'Milestones') + '</h2><p class="ph-sec-meta" aria-hidden="true" data-b="progress-text">' + esc(v.progressShort) + '</p></div>';
        h += '<div class="ph-prog" data-a="sechead" role="progressbar" aria-label="Milestones done" aria-valuemin="0" aria-valuemax="' + v.total + '" aria-valuenow="' + v.doneCount + '" aria-valuetext="' + esc(v.progressText) + '"><span data-a="bar" style="width: ' + v.pct + '%"></span></div>';
        if (v.meta) h += '<p class="ph-meta' + (v.metaNew ? ' is-new' : '') + '" data-a="meta">' + esc(v.meta) + '</p>';
        h += '<ol class="ph-list">';
        h += '<li class="ph-rail" aria-hidden="true" data-a="rail"></li><li class="ph-fill" aria-hidden="true" data-a="fill"></li>';
        v.vrows.forEach(function (r) {
          var bead = function (g) {
            if (g.brk) h += '<li class="ph-gap ph-break' + (g.past ? ' is-past' : '') + '" aria-hidden="true" data-a="gap"><span></span><span class="ph-break-mark">' + BREAK_MARK + '</span><span></span></li>';
            else h += '<li class="ph-gap' + (g.past ? ' is-past' : '') + '" aria-hidden="true" data-a="gap"><span class="ph-gap-mon">' + esc(g.text) + '</span><span class="ph-gap-bead"></span><span></span></li>';
          };
          r.gap.filter(function (g) { return g.past; }).forEach(bead);
          if (r.i === v.todayBefore) h += '<li class="ph-now" aria-hidden="true" data-a="today"><span></span><span class="ph-now-tick"></span><span class="ph-now-text">Today <span>' + esc(v.todayText) + '</span></span></li>';
          r.gap.filter(function (g) { return !g.past; }).forEach(bead);
          var cls = 'ph-row' + (r.done ? ' is-done' : '') + (r.strong ? ' is-strong' : '') + (r.isNext ? ' is-next' : r.forYou ? ' is-fy' : '') + (r.isFinal ? ' is-final' : '');
          h += '<li class="' + cls + (r.isNew ? ' is-new' : '') + '" data-a="vrow" data-k="' + r.i + '">';
          h += '<span class="ph-mon" aria-hidden="true">' + esc(r.mon) + '</span>';
          h += '<span class="ph-node" aria-hidden="true">';
          if (r.isFinal) h += '<span class="ph-flag' + (r.done ? ' is-done' : r.isNext ? ' is-next' : '') + '" data-a="vmark"' + (r.isNext && !r.done ? ' data-b="pulse"' : '') + '>' + ICON.flag + '</span>';
          else if (r.passed) h += '<span class="ph-ring tl-ghost" data-a="vghost"></span><span class="ph-passed" data-a="vmark"><i></i></span>';
          else if (r.done) h += '<span class="ph-ring tl-ghost" data-a="vghost"></span><span class="ph-done" data-a="vmark">' + ICON.tick + '</span>';
          else if (r.isNext) h += '<span class="ph-ring tl-ghost" data-a="vghost"></span><span class="ph-nextdot" data-a="vmark" data-b="pulse"><i></i></span>';
          else h += '<span class="' + (r.forYou ? 'ph-fy' : 'ph-todo') + '" data-a="vmark"></span>';
          h += '</span>';
          h += '<div class="ph-main"><span class="sr">' + esc(r.sr) + '</span>';
          var days = r.days > 0 ? '<span class="ph-days"><b>' + r.days + '</b><span>' + (r.days === 1 ? 'day' : 'days') + '</span></span>' : '';
          if (r.isNext && !r.isFinal) {
            h += '<div class="ph-card" aria-hidden="true"><span class="ph-lift" data-a="lift"></span>';
            h += '<div class="ph-headline"><span class="ph-lead"><span class="ph-word" data-a="word">' + esc(r.word) + '</span>' + (r.forYou ? '<span class="ph-tag">' + esc(v.fyWord || 'For you') + '</span>' : '') + '</span>' + days + '</div>';
            h += '<span class="ph-title">' + esc(r.title) + '</span><span class="ph-sub">' + esc(r.date) + '</span>';
            if (r.note) h += '<span class="ph-note">' + esc(r.note) + '</span>';
            h += '</div>';
          } else if (r.forYou) {
            h += '<div class="ph-card" aria-hidden="true"><span class="ph-wash" data-a="wash"></span>';
            h += '<div class="ph-headline"><span class="ph-lead"><span class="ph-title">' + esc(r.title) + '</span><span class="ph-tag" data-a="tag">' + esc(v.fyWord || 'For you') + '</span></span>' + days + '</div>';
            h += '<span class="ph-sub">' + esc(r.date) + '</span>';
            if (r.note) h += '<span class="ph-note">' + esc(r.note) + '</span>';
            if (r.remind) h += '<span class="ph-remind">' + esc(r.remind) + '</span>';
            h += '</div>';
          } else {
            h += '<span class="ph-title" aria-hidden="true">' + esc(r.title) + '</span>';
            h += '<span class="ph-sub" aria-hidden="true">' + esc(r.date) + (r.note ? '<b> · ' + esc(r.note) + '</b>' : '') + '</span>';
          }
          h += '</div></li>';
        });
        h += '</ol></section>';

        // follow along
        h += '<section class="ph-follow" aria-labelledby="ph-side-h-' + id + '">';
        h += '<h2 class="ph-eyebrow" id="ph-side-h-' + id + '">' + esc(v.sideHeading) + '</h2>';
        var pill = '<div class="ph-pill"><span class="ph-check">' + ICON.tick + '</span><span class="ph-pill-text"><span>Following as</span> <b>' + esc(v.followName) + '</b></span><button type="button" class="ph-unfollow btn-ghost">Unfollow</button></div>';
        if (m4) {
          // Master 4's order and words: what you will get, then the state, then the next email
          h += '<p class="ph-follow-lead">' + esc(v.followLead) + '</p>';
          if (v.fFollowing) { h += pill; if (v.nextEmailGuest) h += '<p class="ph-follow-then">' + esc(v.nextEmailGuest) + '</p>'; }
          else {
            h += '<label class="ph-label" for="ph-email-' + id + '">Email address</label>';
            h += '<div class="ph-field"><input id="ph-email-' + id + '" type="email" autocomplete="off" placeholder="you@example.com" value=""></div>';
            h += '<button type="button" class="ph-submit btn-solid">' + esc(v.submitLabel) + '</button>';
            h += '<p class="ph-follow-then">' + esc(v.trustText) + ' <a class="link">Privacy</a></p>';
          }
        } else {
          h += pill;
          h += '<p class="ph-follow-next">' + esc(v.nextEmailGuest) + '</p>';
          h += '<p class="ph-follow-then">' + esc(v.followingLine) + '</p>';
        }
        h += '</section>';
        h += '<div class="ph-foot">' + (v.hasUpdated ? '<span>Updated ' + esc(v.updated) + '</span><i aria-hidden="true">·</i>' : '') + '<a class="ph-made">Made with <b>signal<span>.</span></b></a></div>';
        h += '<div class="ph-end"></div>';
        h += '</div></div>';

        // top bar
        h += '<div class="ph-top">' + DEVICE_STATUS;
        h += '<div class="ph-bar"><a class="ph-brand" aria-label="Signal Timeline" data-b="brand">timeline<span>.</span></a>';
        h += '<div class="ph-compact" aria-hidden="true" data-b="compact"><span class="ph-compact-name">' + esc(v.title) + '</span><span class="ph-compact-count"><b>' + esc(v.big) + (v.isWord ? '' : ' ' + esc(v.unit1.split(' ')[0])) + '</b> ' + esc(v.isWord ? v.unit1 + ' ' + v.unit2 : v.unit1.split(' ').slice(1).join(' ') + ' ' + v.unit2) + '</span></div>';
        h += '<button type="button" class="ph-share btn-outline">' + ICON.share(16) + 'Share</button></div>';
        h += '<span class="ph-hair" data-b="hair"></span></div>';

        // dock
        h += '<div class="ph-dock">';
        if (v.showCal) h += '<button type="button" class="ph-cal btn-solid">' + ICON.cal(16) + esc(v.calLabel) + '</button>';
        if (v.hasGift) h += '<p class="ph-gift">' + esc(v.giftLead) + ' <a' + (m4 ? ' class="link"' : '') + '>' + esc(v.giftName) + '</a></p>';
        h += '</div>';
        return h + DEVICE_CLOSE;
      }

      /* ── Motion: one easing, transform and opacity ────────────────────────────── */
      function bezier(x1, y1, x2, y2) {
        var cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
        var cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
        var fx = function (t) { return ((ax * t + bx) * t + cx) * t; };
        var fy = function (t) { return ((ay * t + by) * t + cy) * t; };
        return function (x) {
          if (x <= 0) return 0;
          if (x >= 1) return 1;
          var lo = 0, hi = 1, t = x, i, e;
          for (i = 0; i < 40; i++) { e = fx(t); if (Math.abs(e - x) < 1e-6) break; if (e < x) lo = t; else hi = t; t = (lo + hi) / 2; }
          return fy(t);
        };
      }
      var EASE = bezier(0.23, 1, 0.32, 1);
      function clamp01(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }

      // Put an element's style attribute back to the very string the page wrote, or take it away if there
      // was none: a settled page is the same markup, byte for byte, whether or not it has ever been played.
      function unstyle(g) {
        // (Reading the attribute first matters: a style set only through el.style is written to the attribute
        // lazily, and removing it unread leaves an empty style="" behind.)
        if (g.base.css == null) { g.el.getAttribute('style'); g.el.removeAttribute('style'); } else g.el.setAttribute('style', g.base.css);
      }
      function Clock() { this.groups = []; this.map = new Map(); this.chans = []; this.steps = []; this.events = []; this.end = 0; }
      // p: { o: [from, to], x, y, s, sx, sy, origin }. Every tween must end on the element's resting style.
      Clock.prototype.tween = function (el, at, dur, p) {
        if (!el) return this;
        var g = this.map.get(el);
        // some of the page's own elements are placed with a transform (a centred flag, say): motion is
        // added after it, never in place of it
        if (!g) { g = { el: el, tw: [], base: { css: el.getAttribute('style'), t: el.style.transform || '' } }; this.map.set(el, g); this.groups.push(g); }
        g.tw.push({ at: at, dur: dur, p: p });
        g.tw.sort(function (a, b) { return a.at - b.at; });
        g.end = Math.max(g.end || 0, at + dur);
        if (p.origin) g.origin = p.origin;
        this.end = Math.max(this.end, at + dur);
        return this;
      };
      Clock.prototype.chan = function (cb, hops, end) { this.chans.push({ cb: cb, hops: hops, end: end }); var self = this; hops.forEach(function (h) { self.end = Math.max(self.end, h.at + h.dur); }); return this; };
      Clock.prototype.step = function (times, cb) { this.steps.push({ times: times, cb: cb, last: -1 }); return this; };
      Clock.prototype.event = function (at, e) { e.at = at; e.active = false; this.events.push(e); return this; };
      Clock.prototype.render = function (t, seeking) {
        var i, j, g, tw, st, k, key, started, tf, s;
        for (i = 0; i < this.groups.length; i++) {
          g = this.groups[i]; st = {};
          // an element that has finished goes back to its plain resting style at once, so text is drawn
          // the same way from then on and nothing changes when the whole animation ends
          if (t >= g.end) { if (!g.clean) { unstyle(g); g.clean = true; } continue; }
          g.clean = false;
          for (j = 0; j < g.tw.length; j++) {
            tw = g.tw[j]; started = t >= tw.at;
            k = started ? EASE(clamp01((t - tw.at) / tw.dur)) : 0;
            for (key in tw.p) if (key !== 'origin' && (started || !(key in st))) st[key] = tw.p[key][0] + (tw.p[key][1] - tw.p[key][0]) * k;
          }
          if (st.o != null) g.el.style.opacity = st.o.toFixed(3);
          tf = '';
          if (st.x != null || st.y != null) tf += 'translate(' + (st.x || 0).toFixed(2) + 'px,' + (st.y || 0).toFixed(2) + 'px) ';
          if (st.s != null || st.sx != null || st.sy != null) { s = st.s == null ? 1 : st.s; tf += 'scale(' + (s * (st.sx == null ? 1 : st.sx)).toFixed(4) + ',' + (s * (st.sy == null ? 1 : st.sy)).toFixed(4) + ')'; }
          if (tf) g.el.style.transform = g.base.t ? g.base.t + ' ' + tf : tf;
          if (g.origin) g.el.style.transformOrigin = g.origin;
        }
        for (i = 0; i < this.chans.length; i++) {
          var c = this.chans[i], val = c.hops[0].from;
          for (j = 0; j < c.hops.length; j++) { var hp = c.hops[j]; if (t >= hp.at) val = hp.from + (hp.to - hp.from) * EASE(clamp01((t - hp.at) / hp.dur)); }
          c.cb(val);
        }
        for (i = 0; i < this.steps.length; i++) {
          var sp = this.steps[i], nn = 0;
          for (j = 0; j < sp.times.length; j++) if (t >= sp.times[j]) nn += 1;
          if (nn !== sp.last) { sp.last = nn; sp.cb(nn); }
        }
        for (i = 0; i < this.events.length; i++) {
          var ev = this.events[i];
          if (t >= ev.at) { if (!ev.active) { ev.active = true; ev.on(); } if (seeking && ev.seek) ev.seek(t - ev.at); }
          else if (ev.active) { ev.active = false; ev.off(); }
        }
      };
      // Drop every inline value the clock wrote, so the resting styles show.
      Clock.prototype.rest = function (keepEvents) {
        var i;
        for (i = 0; i < this.groups.length; i++) { unstyle(this.groups[i]); this.groups[i].clean = true; }
        for (i = 0; i < this.chans.length; i++) { var hops = this.chans[i].hops; this.chans[i].cb(hops[hops.length - 1].to); if (this.chans[i].end) this.chans[i].end(); }
        for (i = 0; i < this.steps.length; i++) { this.steps[i].last = this.steps[i].times.length; this.steps[i].cb(this.steps[i].times.length); }
        if (!keepEvents) for (i = 0; i < this.events.length; i++) if (this.events[i].active) { this.events[i].active = false; this.events[i].off(); }
      };

      // The design's own halo: `.pulse` (2.4s, twice) from m3.css, started when the next milestone lands.
      var PULSE_MS = 4800;
      function pulseEvent(el) {
        if (!el) return null;
        var hadClass = el.hasAttribute('class');
        return {
          tail: PULSE_MS,
          on: function () { el.classList.remove('pulse'); void el.offsetWidth; el.classList.add('pulse'); },
          off: function () { el.classList.remove('pulse'); if (!hadClass && !el.getAttribute('class')) el.removeAttribute('class'); },
          seek: function (dt) { try { el.getAnimations().forEach(function (a) { a.pause(); a.currentTime = Math.min(dt, PULSE_MS - 1); }); } catch (e) {} }
        };
      }
      function countFrom(to) { var cap = Math.pow(10, String(to).length) - 1; return Math.min(to + 10, cap); }

      // The day count rolls down like a counter: one drum per digit, moved with transforms only.
      // While it runs the number's text is swapped for the drums; at rest the text is put back.
      function roller(el, scaleNow) {
        var text = el.textContent, n = text.length, strips = null, H = 0, pitch = 0;
        function build() {
          var k = scaleNow(), cs = global.getComputedStyle(el), j, d;
          var range = document.createRange();
          range.selectNodeContents(el);
          var total = range.getBoundingClientRect().width / k;
          H = parseFloat(cs.lineHeight) || el.offsetHeight;
          if (!(k > 0) || !(total > 0) || !(H > 0)) return false; // not laid out yet: keep the plain text
          // Each drum is as wide as its own digit was in the plain number, so it stands exactly where that
          // digit stood (the digits of one number are not always the same width).
          var node = el.firstChild, w = [];
          if (node && node.nodeType === 3 && node.length === n && el.childNodes.length === 1) {
            for (j = 0; j < n; j++) { range.setStart(node, j); range.setEnd(node, j + 1); w.push(range.getBoundingClientRect().width / k); }
          } else for (j = 0; j < n; j++) w.push(total / n);
          // One digit to the next is a whole number of CSS pixels on screen and of device pixels, whatever the
          // scale or zoom: only then does a drum at rest draw its digit on the very pixels of the plain text
          // it stands in for (half a CSS pixel out, and the number shifts as the text is handed back).
          var dpr = global.devicePixelRatio || 1, q = 1;
          while (q < 8 && Math.abs(q * dpr - Math.round(q * dpr)) > 0.001) q++;
          if (Math.abs(q * dpr - Math.round(q * dpr)) > 0.001) q = 1;
          pitch = Math.max(Math.round(H * 1.22 * k / q), Math.ceil(H * 1.1 * k / q)) * q / k;
          // The window the drums show through is one step tall and centred on the digit's ink, not on its
          // line: these numbers are set tighter than their own height, so the ink hangs below the line box.
          // At rest the window holds the whole digit and none of its neighbours.
          var above = (pitch - H) / 2, below = above;
          try {
            var g = document.createElement('canvas').getContext('2d');
            g.font = cs.fontStyle + ' ' + cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily;
            var m = g.measureText('0123456789');
            if (m.fontBoundingBoxAscent > 0 && m.actualBoundingBoxAscent > 0) {
              var baseline = (H - (m.fontBoundingBoxAscent + m.fontBoundingBoxDescent)) / 2 + m.fontBoundingBoxAscent;
              var inkTop = baseline - m.actualBoundingBoxAscent, inkBottom = baseline + m.actualBoundingBoxDescent;
              var pad = (pitch - (inkBottom - inkTop)) / 2;
              if (pad > 0) { above = pad - inkTop; below = inkBottom + pad - H; }
            }
          } catch (e) {}
          var h = '<span class="tl-roll" style="height: ' + H + 'px; clip-path: inset(' + (-above).toFixed(2) + 'px ' + (-H) + 'px ' + (-below).toFixed(2) + 'px)">';
          for (j = 0; j < n; j++) {
            h += '<span class="tl-roll-col" style="width: ' + w[j].toFixed(3) + 'px; height: ' + H + 'px"><span class="tl-roll-strip">';
            for (d = 0; d <= 10; d++) h += '<span style="height: ' + pitch.toFixed(4) + 'px; line-height: ' + H + 'px">' + (d % 10) + '</span>';
            h += '</span></span>';
          }
          el.innerHTML = h + '</span>';
          strips = Array.prototype.slice.call(el.querySelectorAll('.tl-roll-strip'));
          return true;
        }
        return {
          set: function (x) {
            if (!strips && !build()) return;
            for (var j = 0; j < n; j++) {
              var p = n - 1 - j, unit = Math.pow(10, p), val;
              if (p === 0) val = x % 10;
              else { var low = x % unit, top = unit - 1; val = (Math.floor(x / unit) % 10) + (low > top ? low - top : 0); }
              strips[j].style.transform = 'translate(0,' + (-val * pitch).toFixed(4) + 'px)';
            }
          },
          end: function () { if (strips) { strips = null; el.textContent = text; } }
        };
      }

      // Stage. The choreography takes about 4.1s; the halo's second pulse fades out at about 6.3s.
      function stageClock(canvas, v, scaleNow) {
        var c = new Clock();
        var q = function (sel) { return canvas.querySelector(sel); };
        var qa = function (sel) { return Array.prototype.slice.call(canvas.querySelectorAll(sel)); };
        var rise = function (el, at, dur, y) { c.tween(el, at, dur || 600, { o: [0, 1], y: [y == null ? 8 : y, 0] }); };

        // 1. who, and how long to go
        rise(q('[data-a=eyebrow]'), 0, 600);
        rise(q('[data-a=title]'), 60, 760, 12);
        var big = q('[data-a=big]');
        rise(big, 140, 700, 16);
        if (!v.isWord && v.days > 1) { var roll = roller(big, scaleNow); c.chan(roll.set, [{ at: 140, dur: 1700, from: countFrom(v.days), to: v.days }], roll.end); }
        rise(q('[data-a=unit]'), 340, 640);
        qa('[data-a=panel]').forEach(function (el, i) { rise(el, 300 + i * 60, 620); });

        // 2. the rail draws left to right and every milestone takes its place on it
        c.tween(q('[data-a=rail]'), 420, 900, { sx: [0, 1], origin: '0 50%' });
        var nodes = qa('[data-a=node]');
        var doneAt = [], T0 = 900, GAP = 250;
        nodes.forEach(function (li, i) {
          var n = v.nodes[i], at = 470 + i * 42;
          var ghost = li.querySelector('[data-a=ghost]'), mark = li.querySelector('[data-a=mark]');
          rise(li.querySelector('[data-a=label]'), at + 60, 560, 6);
          c.tween(ghost || mark, at, 420, { o: [0, 1], s: [0.4, 1] });
          if (n.isDone || n.isPassed) doneAt.push({ at: T0 + doneAt.length * GAP, ghost: ghost, mark: mark });
        });
        // 3. done milestones tick in order; the progress bar and its count step with them
        doneAt.forEach(function (d) {
          c.tween(d.mark, d.at, 460, { o: [0, 1], s: [0.3, 1] });
          c.tween(d.ghost, d.at, 180, { o: [1, 0] });
        });
        if (doneAt.length > 1) c.tween(q('[data-a=donerail]'), T0 + 80, (doneAt.length - 1) * GAP + 180, { sx: [0, 1], origin: '0 50%' });
        var bar = q('[data-a=bar]'), ptext = q('[data-b=progress-text]');
        if (bar && doneAt.length && doneAt.length === v.doneCount) {
          doneAt.forEach(function (d, k) { c.tween(bar, d.at, 560, { sx: [k / v.doneCount, (k + 1) / v.doneCount], origin: '0 50%' }); });
          c.step(doneAt.map(function (d) { return d.at; }), function (k) { ptext.textContent = k >= v.doneCount ? v.progressText : k + ' of ' + v.total + ' ' + v.progressNoun; });
        }
        // 4. the next milestone lands, with the design's two soft pulses
        var tNext = T0 + doneAt.length * GAP + 40;
        nodes.forEach(function (li, i) {
          var n = v.nodes[i], flag = li.querySelector('[data-a=flag]');
          if (n.isNextDot) {
            c.tween(li.querySelector('[data-a=mark]'), tNext, 560, { o: [0, 1], s: [0.3, 1] });
            c.tween(li.querySelector('[data-a=ghost]'), tNext, 180, { o: [1, 0] });
            rise(flag, tNext + 80, 480, 4);
          } else if (flag) rise(flag, tNext + 360, 480, 4);
        });
        var pe = pulseEvent(q('[data-b=pulse]'));
        if (pe) c.event(tNext + 80, pe);
        qa('[data-a=month]').forEach(function (el, i) { c.tween(el, tNext + 160 + i * 45, 520, { o: [0, 1] }); });

        // 5. what is coming up, in order
        var tUp = tNext + 420;
        c.tween(q('[data-a=uphead]'), tUp, 520, { o: [0, 1] });
        qa('[data-a=row]').forEach(function (el, i) { rise(el, tUp + 110 + i * 130, 640, 10); });

        // 6. following is confirmed
        var tSide = tUp + 560;
        c.tween(q('[data-a=sidehead]'), tSide, 520, { o: [0, 1] });
        rise(q('[data-a=pill]'), tSide + 110, 600);
        c.tween(q('[data-a=check]'), tSide + 430, 520, { o: [0, 1], s: [0.3, 1] });
        c.tween(q('[data-a=following]'), tSide + 510, 560, { o: [0, 1], x: [-6, 0] });
        c.tween(q('[data-a=unfollow]'), tSide + 680, 480, { o: [0, 1] });
        qa('[data-a=sideline]').forEach(function (el, i) { rise(el, tSide + 820 + i * 130, 560, 6); });
        return c;
      }

      // Phone. The choreography takes about 6.4s; the halo's second pulse fades out at about 9s.
      function phoneClock(canvas, v, geo, setScroll, scaleNow) {
        var c = new Clock();
        var q = function (sel) { return canvas.querySelector(sel); };
        var qa = function (sel) { return Array.prototype.slice.call(canvas.querySelectorAll(sel)); };
        var rise = function (el, at, dur, y) { c.tween(el, at, dur || 600, { o: [0, 1], y: [y == null ? 10 : y, 0] }); };

        // 1. the page arrives and the count settles
        qa('[data-a=hero]').forEach(function (el, i) { rise(el, 40 + i * 90, 700, 12); });
        var big = q('[data-a=big]');
        if (!v.isWord && v.days > 1) { var roll = roller(big, scaleNow); c.chan(roll.set, [{ at: 200, dur: 1700, from: countFrom(v.days), to: v.days }], roll.end); }
        qa('[data-a=sechead]').forEach(function (el, i) { c.tween(el, 560 + i * 60, 600, { o: [0, 1] }); });
        var meta = q('[data-a=meta]');
        c.tween(q('[data-a=rail]'), 700, 900, { sy: [0, 1], origin: '50% 0' });
        var rows = qa('[data-a=vrow]');
        rows.forEach(function (li, i) { rise(li, 720 + Math.min(i, 5) * 70, 640, 10); });
        qa('[data-a=gap]').forEach(function (el, i) { c.tween(el, 860 + Math.min(i, 3) * 60, 600, { o: [0, 1] }); });

        // 2. two flicks down the timeline while the rail fills to today
        var S1 = 1650, S2 = 2950, HOP = 1250;
        c.chan(setScroll, [{ at: S1, dur: HOP, from: 0, to: geo.midY }, { at: S2, dur: HOP, from: geo.midY, to: geo.restY }]);
        var fill = q('[data-a=fill]');
        var tickAt = [], fillDone = 0, doneModel = v.vrows.filter(function (r) { return r.done; });
        // two done milestones tick 460ms apart; more of them share about the same stretch of time
        var apart = doneModel.length > 2 ? Math.min(460, 940 / (doneModel.length - 2)) : 460;
        if (fill && geo.fillLen > 0) {
          var F0 = S1 + 380, prev = 0, hops = [];
          doneModel.forEach(function (r, k) {
            var f = clamp01((geo.centers[r.i] - geo.centers[0]) / geo.fillLen);
            if (k === 0) { tickAt.push(F0); return; }
            var at = F0 + 260 + (k - 1) * apart;
            hops.push({ at: at, dur: 640, from: prev, to: f });
            tickAt.push(at + 300);
            prev = f;
          });
          hops.push({ at: Math.max(S2 + 120, (tickAt[tickAt.length - 1] || F0) + 300), dur: 800, from: prev, to: 1 });
          fillDone = hops[hops.length - 1].at;
          c.tween(fill, 0, 1, { sy: [0, 0], origin: '50% 0' });
          hops.forEach(function (hp) { c.tween(fill, hp.at, hp.dur, { sy: [hp.from, hp.to], origin: '50% 0' }); });
          c.tween(q('[data-a=today]'), hops[hops.length - 1].at + 380, 560, { o: [0, 1], x: [-6, 0] });
        }
        // 3. done milestones tick as the fill reaches them
        var doneRows = rows.filter(function (li, i) { return v.vrows[i].done; });
        doneRows.forEach(function (li, k) {
          var at = tickAt[k] == null ? S1 + 380 + k * 300 : tickAt[k];
          tickAt[k] = at;
          c.tween(li.querySelector('[data-a=vmark]'), at, 480, { o: [0, 1], s: [0.3, 1] });
          // Master 3 holds a hollow ring where each tick will land. In Master 4's words that ring would say
          // "still to do" about something done for up to two seconds, so there the place stays empty.
          var gh = li.querySelector('[data-a=vghost]');
          if (gh && v.lang !== 'm4') { c.tween(gh, 0, 1, { o: [1, 1] }); c.tween(gh, at, 180, { o: [1, 0] }); }
        });
        var bar = q('[data-a=bar]'), ptext = q('[data-b=progress-text]');
        if (bar && doneRows.length && doneRows.length === v.doneCount) {
          c.tween(bar, 0, 1, { sx: [0, 0], origin: '0 50%' });
          doneRows.forEach(function (li, k) { c.tween(bar, tickAt[k], 560, { sx: [k / v.doneCount, (k + 1) / v.doneCount], origin: '0 50%' }); });
          // Master 3 counts its label up with the ticks; Master 4's label says the true number throughout
          if (v.lang !== 'm4') c.step(tickAt.slice(0, v.doneCount), function (k) { ptext.textContent = k >= v.doneCount ? v.progressShort : k + ' of ' + v.total + ' done'; });
        }
        // the line under the heading: with the heading, or, for a returning guest, just before the first
        // milestone that is new to them is ticked
        if (meta) {
          var firstNew = -1;
          doneModel.forEach(function (r, k) { if (firstNew < 0 && r.isNew) firstNew = k; });
          rise(meta, firstNew > -1 && tickAt[firstNew] != null ? tickAt[firstNew] - 380 : 680, 640, 6);
        }
        // 4. the next milestone lifts off the page, once the rail has filled to today
        var tNext = Math.max(S2 + 1050, fillDone + 420);
        var nx = q('.ph-row.is-next');
        if (nx) {
          var gh2 = nx.querySelector('[data-a=vghost]'), lift = nx.querySelector('[data-a=lift]');
          if (gh2) { c.tween(gh2, 0, 1, { o: [1, 1] }); c.tween(gh2, tNext, 180, { o: [1, 0] }); }
          c.tween(nx.querySelector('[data-a=vmark]'), tNext, 560, { o: [0, 1], s: [0.3, 1] });
          if (lift) c.tween(lift, tNext - 60, 800, { o: [0, 1], s: [0.96, 1] });
          c.tween(nx.querySelector('[data-a=word]'), tNext + 140, 520, { o: [0, 1], x: [-5, 0] });
          var pe = pulseEvent(nx.querySelector('[data-b=pulse]'));
          if (pe) c.event(tNext + 200, pe);
        }
        // 5. the one thing the guest has to do is picked out
        var tFy = tNext + 1200;
        qa('.ph-row.is-fy').forEach(function (li, i) {
          c.tween(li.querySelector('[data-a=wash]'), tFy + i * 200, 800, { o: [0, 1], s: [0.96, 1] });
          c.tween(li.querySelector('[data-a=tag]'), tFy + 180 + i * 200, 560, { o: [0, 1], s: [0.8, 1] });
        });
        return c;
      }



      /* ══ Master 4 ════════════════════════════════════════════════════════════════
         The design itself, not a copy of it: build.mjs drops the template and the logic class from
         M4-Core.dc.html in below, untouched. What is written here is the little that runs them: a stand-in
         for the browser objects the class reaches for, a template interpreter that follows the design
         tool's own rules, the two sample changes, and the motion. */
      var M4_TEMPLATE = "\n<helmet>\n<link rel=\"stylesheet\" href=\"https://fonts.googleapis.com/css2?family=Geist:wght@400;600&amp;display=swap\">\n<style>\nbody{margin:0}\n</style>\n</helmet>\n<div class=\"m4 {{themeClass}}\" style=\"{{rootStyle}}\" onMouseDown=\"{{rootDown}}\">\n<div class=\"sr\" role=\"status\" aria-live=\"polite\">{{live}}</div>\n\n<sc-if value=\"{{isStage}}\" hint-placeholder-val=\"{{ true }}\">\n<div style=\"{{stageStyle}}\">\n\n<header style=\"position: absolute; left: 64px; top: 0; width: 1312px; height: 64px; display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid var(--line)\">\n<a href=\"{{markHref}}\" target=\"_blank\" rel=\"noopener\" aria-label=\"timeline. Made with Signal\" style=\"font-size: 20px; line-height: 24px; font-weight: 600; letter-spacing: -0.045em; color: var(--ink)\">timeline<span style=\"color: var(--accent)\">.</span></a>\n<div style=\"display: flex; align-items: center; gap: 10px\">\n<sc-if value=\"{{previewing}}\" hint-placeholder-val=\"{{ false }}\">\n<button id=\"m4-unpreview\" type=\"button\" class=\"btn-ghost\" onClick=\"{{endPreview}}\" style=\"height: 40px; padding: 0 16px; border: 1px solid transparent; border-radius: 999px; font-size: 14px; line-height: 20px; color: var(--ink-2); cursor: pointer\">Back to your view</button>\n</sc-if>\n<sc-if value=\"{{isOwner}}\" hint-placeholder-val=\"{{ false }}\">\n<a href=\"{{editHref}}\" class=\"btn-outline\" style=\"display: inline-flex; align-items: center; gap: 10px; height: 40px; padding: 0 18px 0 16px; border: 1px solid var(--edge); border-radius: 999px; font-size: 14px; line-height: 20px; color: var(--ink)\"><svg width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M4 20h4L19 9a2.1 2.1 0 0 0-3-3L5 17v3z\"></path><path d=\"M14 7l3 3\"></path></svg>Edit timeline</a>\n</sc-if>\n<div id=\"m4-share-wrap\" style=\"position: relative\" onKeyDown=\"{{shareKey}}\">\n<button id=\"m4-share\" type=\"button\" class=\"btn-outline\" onClick=\"{{share}}\" aria-expanded=\"{{sharePopStr}}\" aria-controls=\"{{shareControls}}\" style=\"display: inline-flex; align-items: center; gap: 10px; height: 40px; padding: 0 18px 0 16px; border: 1px solid var(--edge); border-radius: 999px; font-size: 14px; line-height: 20px; cursor: pointer\">\n<sc-if value=\"{{notCopied}}\" hint-placeholder-val=\"{{ true }}\"><svg width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M12 3v12\"></path><path d=\"M7.5 7.5L12 3l4.5 4.5\"></path><path d=\"M8 11H6a1.5 1.5 0 0 0-1.5 1.5v7A1.5 1.5 0 0 0 6 21h12a1.5 1.5 0 0 0 1.5-1.5v-7A1.5 1.5 0 0 0 18 11h-2\"></path></svg></sc-if>\n<sc-if value=\"{{copied}}\" hint-placeholder-val=\"{{ false }}\"><svg width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M5 12.5l4.5 4.5L19 7.5\"></path></svg></sc-if>\n{{shareLabel}}\n</button>\n<sc-if value=\"{{sharePopOpen}}\" hint-placeholder-val=\"{{ false }}\">\n<div id=\"m4-share-pop\" class=\"pop\" style=\"position: absolute; right: 0; top: 52px; width: 330px; padding: 16px 18px 18px; border: 1px solid var(--line); border-radius: 16px; background: var(--surface); box-shadow: var(--shadow); z-index: 40\">\n<sc-if value=\"{{copied}}\" hint-placeholder-val=\"{{ true }}\"><p style=\"margin: 0; font-size: 14px; line-height: 20px; font-weight: 600\">Link copied</p></sc-if>\n<sc-if value=\"{{shareManual}}\" hint-placeholder-val=\"{{ false }}\">\n<label for=\"m4-share-url\" style=\"display: block; font-size: 14px; line-height: 20px; font-weight: 600\">Copy this link</label>\n<input id=\"m4-share-url\" type=\"text\" readonly=\"readonly\" value=\"{{shareUrl}}\" onChange=\"{{noop}}\" onFocus=\"{{selectAll}}\" style=\"width: 100%; height: 40px; margin-top: 8px; padding: 0 12px; border: 1px solid var(--edge); border-radius: 10px; background: var(--bg); font-size: 14px\">\n</sc-if>\n<p style=\"margin: 6px 0 0; font-size: 13px; line-height: 18px; color: var(--ink-2)\">{{shareNote}}</p>\n</div>\n</sc-if>\n</div>\n<sc-if value=\"{{isOwner}}\" hint-placeholder-val=\"{{ false }}\">\n<span aria-hidden=\"true\" style=\"width: 1px; height: 16px; margin: 0 8px; background: var(--edge-soft)\"></span>\n<div id=\"m4-acct-wrap\" style=\"position: relative\" onKeyDown=\"{{acctKey}}\" onBlur=\"{{acctBlur}}\">\n<button id=\"m4-acct\" type=\"button\" onClick=\"{{toggleAcct}}\" aria-haspopup=\"menu\" aria-expanded=\"{{acctOpenStr}}\" aria-label=\"{{acctLabel}}\" style=\"display: flex; align-items: center; gap: 10px; height: 44px; padding: 0 4px; border: 1px solid transparent; border-radius: 999px; background: none; cursor: pointer\">\n<span style=\"display: flex; align-items: center; justify-content: center; width: 32px; height: 32px; border-radius: 50%; background: var(--chip); font-size: 13px; font-weight: 600\">{{initial}}</span>\n<svg width=\"12\" height=\"12\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M6 9l6 6 6-6\"></path></svg>\n</button>\n<sc-if value=\"{{acctOpen}}\" hint-placeholder-val=\"{{ false }}\">\n<div role=\"menu\" aria-label=\"Account\" class=\"pop\" style=\"position: absolute; right: 0; top: 52px; width: 230px; padding: 6px; border: 1px solid var(--line); border-radius: 16px; background: var(--surface); box-shadow: var(--shadow); z-index: 40\">\n<button id=\"m4-acct-1\" role=\"menuitem\" tabindex=\"-1\" type=\"button\" class=\"menu-item\" onClick=\"{{startPreview}}\" style=\"display: flex; align-items: center; width: 100%; height: 44px; padding: 0 12px; border: 1px solid transparent; border-radius: 10px; font-size: 14px; text-align: left; cursor: pointer\">Preview as a guest</button>\n<button id=\"m4-acct-2\" role=\"menuitem\" tabindex=\"-1\" type=\"button\" class=\"menu-item\" onClick=\"{{closeAcct}}\" style=\"display: flex; align-items: center; width: 100%; height: 44px; padding: 0 12px; border: 1px solid transparent; border-radius: 10px; font-size: 14px; text-align: left; color: var(--ink-2); cursor: pointer\">Sign out</button>\n</div>\n</sc-if>\n</div>\n</sc-if>\n</div>\n</header>\n\n<main>\n<div style=\"{{heroStyle}}\">\n<p style=\"margin: 0; font-size: 12px; line-height: 16px; font-weight: 600; letter-spacing: 0.14em; text-transform: uppercase; color: var(--ink-2)\">{{eyebrow}}</p>\n<h1 style=\"{{h1Style}}\">{{title}}</h1>\n<p style=\"display: flex; align-items: flex-end; gap: 18px; margin: 16px 0 0\">\n<span class=\"sr\">{{countSr}}</span>\n<span aria-hidden=\"true\" style=\"{{bigStyle}}\">{{big}}</span>\n<span aria-hidden=\"true\" style=\"display: block; padding-bottom: 6px; font-size: 24px; line-height: 30px; letter-spacing: -0.02em; white-space: nowrap; color: var(--ink)\"><span style=\"display: block\">{{unit1}}</span><span style=\"display: block\">{{unit2}}</span></span>\n</p>\n</div>\n\n<section aria-labelledby=\"m4-day-h\" style=\"position: absolute; left: 996px; top: 104px; width: 380px; height: 250px\">\n<h2 id=\"m4-day-h\" style=\"margin: 0; font-size: 12px; line-height: 16px; font-weight: 600; letter-spacing: 0.14em; text-transform: uppercase; color: var(--ink-2)\">{{panelLabelText}}</h2>\n<p style=\"margin: 30px 0 0; font-size: 32px; line-height: 38px; font-weight: 600; letter-spacing: -0.035em; overflow-wrap: anywhere; color: var(--ink)\">{{panelDate}}</p>\n<sc-if value=\"{{hasPanelTime}}\" hint-placeholder-val=\"{{ true }}\"><p style=\"margin: 8px 0 0; font-size: 15px; line-height: 22px; font-weight: 600; color: var(--ink)\">{{panelTime}}</p></sc-if>\n<sc-if value=\"{{hasPanelPlace}}\" hint-placeholder-val=\"{{ true }}\"><p style=\"{{placeStyle}}\"><a class=\"link\" href=\"{{mapsHref}}\" target=\"_blank\" rel=\"noopener\">{{place}}</a></p></sc-if>\n<sc-if value=\"{{hasPanelExtra}}\" hint-placeholder-val=\"{{ false }}\"><p style=\"margin: 2px 0 0; font-size: 15px; line-height: 22px; color: var(--ink-2)\">{{panelExtra}}</p></sc-if>\n<sc-if value=\"{{showProgress}}\" hint-placeholder-val=\"{{ true }}\">\n<div style=\"position: absolute; left: 0; right: 0; bottom: 66px\">\n<p aria-hidden=\"true\" style=\"margin: 0; font-size: 13px; line-height: 18px; color: var(--ink-2)\">{{progressText}}</p>\n<div role=\"progressbar\" aria-label=\"{{progressLabel}}\" aria-valuemin=\"0\" aria-valuemax=\"{{total}}\" aria-valuenow=\"{{doneCount}}\" aria-valuetext=\"{{progressText}}\" style=\"position: relative; height: 4px; margin-top: 8px; border-radius: 2px; background: var(--track); overflow: hidden\"><span class=\"bar-fill\" style=\"{{barStyle}}\"></span></div>\n</div>\n</sc-if>\n<div style=\"position: absolute; left: 0; bottom: 0; display: flex; align-items: center; gap: 8px\">\n<sc-if value=\"{{showCal}}\" hint-placeholder-val=\"{{ true }}\">\n<div id=\"m4-cal-wrap\" style=\"position: relative\" onKeyDown=\"{{calKey}}\" onBlur=\"{{calBlur}}\">\n<button id=\"m4-cal\" type=\"button\" class=\"btn-solid\" onClick=\"{{toggleCal}}\" aria-haspopup=\"menu\" aria-expanded=\"{{calOpenStr}}\" style=\"display: inline-flex; align-items: center; gap: 10px; height: 44px; padding: 0 18px 0 20px; border: 1px solid transparent; border-radius: 999px; background: var(--btn); color: var(--btn-fg); font-size: 14px; line-height: 20px; font-weight: 600; white-space: nowrap; cursor: pointer\">\n<sc-if value=\"{{calIdle}}\" hint-placeholder-val=\"{{ true }}\"><svg width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"3.5\" y=\"5\" width=\"17\" height=\"15.5\" rx=\"2.5\"></rect><path d=\"M3.5 10h17\"></path><path d=\"M8 3v4\"></path><path d=\"M16 3v4\"></path></svg></sc-if>\n<sc-if value=\"{{calFlashG}}\" hint-placeholder-val=\"{{ false }}\"><svg width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M14 4h6v6\"></path><path d=\"M20 4l-9 9\"></path><path d=\"M18 14v4.5A1.5 1.5 0 0 1 16.5 20h-11A1.5 1.5 0 0 1 4 18.5v-11A1.5 1.5 0 0 1 5.5 6H10\"></path></svg></sc-if>\n<sc-if value=\"{{calFlashD}}\" hint-placeholder-val=\"{{ false }}\"><svg width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M12 4v11\"></path><path d=\"M7.5 10.5L12 15l4.5-4.5\"></path><path d=\"M5 20h14\"></path></svg></sc-if>\n<sc-if value=\"{{calFlashC}}\" hint-placeholder-val=\"{{ false }}\"><svg width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M5 12.5l4.5 4.5L19 7.5\"></path></svg></sc-if>\n{{calLabel}}\n<sc-if value=\"{{calIdle}}\" hint-placeholder-val=\"{{ true }}\"><svg width=\"12\" height=\"12\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" style=\"margin-left: 2px; opacity: 0.7\"><path d=\"M6 9l6 6 6-6\"></path></svg></sc-if>\n</button>\n<sc-if value=\"{{calOpen}}\" hint-placeholder-val=\"{{ false }}\">\n<div class=\"pop\" style=\"position: absolute; left: 0; top: 52px; width: 330px; padding: 6px; border: 1px solid var(--line); border-radius: 16px; background: var(--surface); box-shadow: var(--shadow); z-index: 40\">\n<sc-if value=\"{{calMenuOn}}\" hint-placeholder-val=\"{{ true }}\">\n<div role=\"menu\" aria-label=\"{{calMenuLabel}}\" aria-describedby=\"m4-cal-note\">\n<sc-for list=\"{{calItems}}\" as=\"ci\" hint-placeholder-count=\"3\">\n<sc-if value=\"{{ci.isLink}}\" hint-placeholder-val=\"{{ true }}\"><a id=\"{{ci.id}}\" role=\"menuitem\" tabindex=\"-1\" class=\"menu-item\" href=\"{{ci.href}}\" target=\"{{ci.target}}\" rel=\"noopener\" download=\"{{ci.download}}\" onClick=\"{{ci.onPick}}\" style=\"display: flex; flex-direction: column; justify-content: center; min-height: 54px; padding: 6px 12px; border-radius: 10px\"><span style=\"font-size: 14px; line-height: 20px; color: var(--ink)\">{{ci.label}}</span><span style=\"font-size: 13px; line-height: 18px; color: var(--ink-3)\">{{ci.sub}}</span></a></sc-if>\n<sc-if value=\"{{ci.isButton}}\" hint-placeholder-val=\"{{ false }}\"><button id=\"{{ci.id}}\" role=\"menuitem\" tabindex=\"-1\" type=\"button\" class=\"menu-item\" onClick=\"{{ci.onPick}}\" style=\"display: flex; flex-direction: column; justify-content: center; width: 100%; min-height: 54px; padding: 6px 12px; border: 1px solid transparent; border-radius: 10px; text-align: left; cursor: pointer\"><span style=\"font-size: 14px; line-height: 20px; color: var(--ink)\">{{ci.label}}</span><span style=\"font-size: 13px; line-height: 18px; color: var(--ink-3)\">{{ci.sub}}</span></button></sc-if>\n</sc-for>\n</div>\n<p id=\"m4-cal-note\" style=\"margin: 6px 0 0; padding: 10px 12px 6px; border-top: 1px solid var(--line); font-size: 13px; line-height: 18px; color: var(--ink-3)\">{{calNote}}</p>\n<sc-if value=\"{{hasInAppNote}}\" hint-placeholder-val=\"{{ false }}\"><p style=\"margin: 0; padding: 0 12px 8px; font-size: 13px; line-height: 18px; color: var(--ink-2)\">{{inAppNote}}</p></sc-if>\n</sc-if>\n<sc-if value=\"{{calManual}}\" hint-placeholder-val=\"{{ false }}\">\n<div style=\"padding: 10px 12px 12px\">\n<label for=\"m4-cal-text\" style=\"display: block; font-size: 14px; line-height: 20px; font-weight: 600\">Copy this</label>\n<input id=\"m4-cal-text\" type=\"text\" readonly=\"readonly\" value=\"{{copyText}}\" onChange=\"{{noop}}\" onFocus=\"{{selectAll}}\" style=\"width: 100%; height: 40px; margin-top: 8px; padding: 0 12px; border: 1px solid var(--edge); border-radius: 10px; background: var(--bg); font-size: 14px\">\n</div>\n</sc-if>\n</div>\n</sc-if>\n</div>\n</sc-if>\n<sc-if value=\"{{showDirSolid}}\" hint-placeholder-val=\"{{ false }}\">\n<a href=\"{{mapsHref}}\" target=\"_blank\" rel=\"noopener\" class=\"btn-solid\" style=\"display: inline-flex; align-items: center; gap: 10px; height: 44px; padding: 0 22px 0 20px; border: 1px solid transparent; border-radius: 999px; background: var(--btn); color: var(--btn-fg); font-size: 14px; line-height: 20px; font-weight: 600; white-space: nowrap\"><svg width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0C18.5 15.4 12 21 12 21z\"></path><circle cx=\"12\" cy=\"10\" r=\"2.4\"></circle></svg>Get directions</a>\n</sc-if>\n<sc-if value=\"{{showDirOutline}}\" hint-placeholder-val=\"{{ false }}\">\n<a href=\"{{mapsHref}}\" target=\"_blank\" rel=\"noopener\" class=\"btn-outline\" style=\"display: inline-flex; align-items: center; gap: 8px; height: 44px; padding: 0 18px 0 16px; border: 1px solid var(--edge); border-radius: 999px; font-size: 14px; line-height: 20px; color: var(--ink); white-space: nowrap\"><svg width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0C18.5 15.4 12 21 12 21z\"></path><circle cx=\"12\" cy=\"10\" r=\"2.4\"></circle></svg>Directions</a>\n</sc-if>\n</div>\n</section>\n\n<section aria-labelledby=\"m4-tl-h\" style=\"position: absolute; left: 0; top: 380px; width: 1440px; height: 160px\">\n<h2 id=\"m4-tl-h\" class=\"sr\">{{listHeading}}</h2>\n<div class=\"rail\" aria-hidden=\"true\" style=\"{{railStyle}}\"></div>\n<sc-if value=\"{{hasDoneRail}}\" hint-placeholder-val=\"{{ true }}\"><div class=\"rail-done\" aria-hidden=\"true\" style=\"{{doneRailStyle}}\"></div></sc-if>\n<ol style=\"margin: 0; padding: 0; list-style: none\">\n<sc-for list=\"{{nodes}}\" as=\"n\" hint-placeholder-count=\"9\">\n<li style=\"{{n.liStyle}}\">\n<sc-if value=\"{{n.srInLi}}\" hint-placeholder-val=\"{{ true }}\"><span class=\"sr\">{{n.sr}}</span></sc-if>\n<sc-if value=\"{{n.hasFlag}}\" hint-placeholder-val=\"{{ false }}\"><span aria-hidden=\"true\" style=\"{{n.flagStyle}}\">{{n.flag}}</span></sc-if>\n<span aria-hidden=\"true\" style=\"position: absolute; left: 0; top: 30px; width: 28px; height: 28px; display: flex; align-items: center; justify-content: center\">\n<sc-if value=\"{{n.isDone}}\" hint-placeholder-val=\"{{ false }}\"><span class=\"dot\" style=\"display: flex; align-items: center; justify-content: center; width: 14px; height: 14px; border-radius: 50%; background: var(--ink-3); color: var(--bg)\"><svg width=\"8\" height=\"8\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"3.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M5 12.5l4.5 4.5L19 7.5\"></path></svg></span></sc-if>\n<sc-if value=\"{{n.isPassed}}\" hint-placeholder-val=\"{{ false }}\"><span class=\"dot\" style=\"width: 12px; height: 12px; border-radius: 50%; background: var(--ink-3)\"></span></sc-if>\n<sc-if value=\"{{n.isNextDot}}\" hint-placeholder-val=\"{{ false }}\"><span class=\"pulse dot\" style=\"display: flex; align-items: center; justify-content: center; width: 28px; height: 28px; border-radius: 50%; border: 1.5px solid var(--accent); background: var(--bg)\"><span style=\"width: 14px; height: 14px; border-radius: 50%; background: var(--accent)\"></span></span></sc-if>\n<sc-if value=\"{{n.isTodo}}\" hint-placeholder-val=\"{{ true }}\"><span class=\"dot\" style=\"{{n.todoStyle}}\"></span></sc-if>\n<sc-if value=\"{{n.isFinal}}\" hint-placeholder-val=\"{{ false }}\"><span class=\"{{n.finalClass}}\" style=\"{{n.finalStyle}}\"><svg width=\"12\" height=\"12\" viewBox=\"0 0 24 24\" fill=\"currentColor\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M5 21V3.5\"></path><path d=\"M5 4h13l-3 4.5 3 4.5H5z\"></path></svg></span></sc-if>\n</span>\n<sc-if value=\"{{n.hasTip}}\" hint-placeholder-val=\"{{ false }}\"><button type=\"button\" class=\"node-btn\" aria-label=\"{{n.sr}}\" onClick=\"{{n.toggleTip}}\" onKeyDown=\"{{n.tipKey}}\" onBlur=\"{{n.tipBlur}}\" onMouseLeave=\"{{n.tipLeave}}\"><span class=\"{{n.tipClass}}\" aria-hidden=\"true\" style=\"position: absolute; left: 14px; bottom: 36px; width: 0; height: 0; z-index: 5\"><span style=\"{{n.tipInner}}\">{{n.tip}}</span></span></button></sc-if>\n<sc-if value=\"{{n.hasLabel}}\" hint-placeholder-val=\"{{ true }}\"><span aria-hidden=\"true\" style=\"{{n.labelStyle}}\"><span style=\"{{n.titleStyle}}\">{{n.title}}</span><span style=\"display: block; margin-top: 4px; font-size: 13px; line-height: 17px; color: var(--ink-3)\">{{n.dateText}}</span></span></sc-if>\n</li>\n</sc-for>\n</ol>\n<div aria-hidden=\"true\">\n<sc-for list=\"{{railLines}}\" as=\"l\" hint-placeholder-count=\"4\"><span style=\"{{l.style}}\"></span></sc-for>\n<sc-for list=\"{{railBreaks}}\" as=\"b\" hint-placeholder-count=\"2\"><span style=\"{{b.style}}\"><svg width=\"10\" height=\"10\" viewBox=\"0 0 10 10\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.2\" stroke-linecap=\"round\" aria-hidden=\"true\"><path d=\"M2 9L5 1\"></path><path d=\"M5 9L8 1\"></path></svg></span></sc-for>\n<sc-for list=\"{{monthMarks}}\" as=\"m\" hint-placeholder-count=\"5\"><span style=\"{{m.style}}\">{{m.text}}</span></sc-for>\n</div>\n</section>\n\n<sc-if value=\"{{leftRows}}\" hint-placeholder-val=\"{{ true }}\">\n<section aria-labelledby=\"m4-up-h\" style=\"position: absolute; left: 64px; top: 552px; width: 860px\">\n<div style=\"display: flex; justify-content: space-between; align-items: center; gap: 24px; height: 20px\">\n<h2 id=\"m4-up-h\" style=\"flex: none; margin: 0; font-size: 12px; line-height: 16px; font-weight: 600; letter-spacing: 0.14em; text-transform: uppercase; color: var(--ink-2)\">{{upHeading}}</h2>\n<div style=\"display: flex; align-items: center; justify-content: flex-end; gap: 16px; min-width: 0\">\n<sc-if value=\"{{hasUpMeta}}\" hint-placeholder-val=\"{{ true }}\"><p style=\"{{upMetaStyle}}\">{{upMeta}}</p></sc-if>\n<sc-if value=\"{{many}}\" hint-placeholder-val=\"{{ false }}\"><button id=\"m4-all\" type=\"button\" class=\"link\" onClick=\"{{openAll}}\" aria-haspopup=\"dialog\" style=\"flex: none; padding: 0; border: 0; background: none; font-size: 13px; line-height: 18px; color: var(--ink); cursor: pointer\">See all {{total}} dates</button></sc-if>\n</div>\n</div>\n<ul style=\"margin: 12px 0 0; padding: 0; list-style: none\">\n<sc-for list=\"{{rows}}\" as=\"r\" hint-placeholder-count=\"3\">\n<li style=\"position: relative; display: grid; grid-template-columns: 104px minmax(0, 1fr) auto; align-items: center; column-gap: 16px; height: 52px; border-top: 1px solid var(--line)\">\n<span class=\"sr\">{{r.sr}}</span>\n<span aria-hidden=\"true\" style=\"display: flex; align-items: baseline; gap: 6px\"><span style=\"font-size: 24px; line-height: 28px; font-weight: 400; letter-spacing: -0.03em; color: var(--ink)\">{{r.num}}</span><span style=\"font-size: 13px; line-height: 18px; color: var(--ink-3)\">{{r.unit}}</span></span>\n<span aria-hidden=\"true\" style=\"min-width: 0\">\n<span style=\"display: flex; align-items: center; gap: 10px; min-width: 0\"><span style=\"{{r.titleStyle}}\">{{r.title}}</span><sc-if value=\"{{r.isNext}}\" hint-placeholder-val=\"{{ false }}\"><span class=\"tag\" style=\"flex: none; display: inline-flex; align-items: center; height: 22px; padding: 0 8px; border-radius: 999px; background: var(--accent-wash); color: var(--accent); font-size: 12px; line-height: 16px; font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase\">Next</span></sc-if><sc-if value=\"{{r.hasFy}}\" hint-placeholder-val=\"{{ false }}\"><span class=\"tag\" style=\"flex: none; display: inline-flex; align-items: center; height: 22px; padding: 0 7px; border: 1.5px solid var(--ink); border-radius: 999px; color: var(--ink); font-size: 12px; line-height: 16px; font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase\">{{r.fyTag}}</span></sc-if></span>\n<sc-if value=\"{{r.hasNote}}\" hint-placeholder-val=\"{{ false }}\"><span style=\"{{r.noteStyle}}\">{{r.note}}</span></sc-if>\n</span>\n<span aria-hidden=\"true\" style=\"font-size: 13px; line-height: 18px; color: var(--ink-3); white-space: nowrap\">{{r.date}}</span>\n</li>\n</sc-for>\n</ul>\n</section>\n</sc-if>\n\n<sc-if value=\"{{leftDoneLine}}\" hint-placeholder-val=\"{{ false }}\">\n<section aria-labelledby=\"m4-up-h\" style=\"position: absolute; left: 64px; top: 552px; width: 860px\">\n<div style=\"display: flex; justify-content: space-between; align-items: center; gap: 24px; height: 20px\">\n<h2 id=\"m4-up-h\" style=\"flex: none; margin: 0; font-size: 12px; line-height: 16px; font-weight: 600; letter-spacing: 0.14em; text-transform: uppercase; color: var(--ink-2)\">{{upHeading}}</h2>\n<sc-if value=\"{{hasUpMeta}}\" hint-placeholder-val=\"{{ false }}\"><p style=\"{{upMetaStyle}}\">{{upMeta}}</p></sc-if>\n</div>\n<p style=\"margin: 12px 0 0; padding-top: 16px; border-top: 1px solid var(--line); font-size: 15px; line-height: 22px; color: var(--ink)\">{{doneLine}}</p>\n</section>\n</sc-if>\n\n<sc-if value=\"{{leftPlan}}\" hint-placeholder-val=\"{{ false }}\">\n<section aria-labelledby=\"m4-plan-h\" style=\"position: absolute; left: 64px; top: 552px; width: 860px\">\n<h2 id=\"m4-plan-h\" style=\"margin: 0; height: 20px; font-size: 12px; line-height: 20px; font-weight: 600; letter-spacing: 0.14em; text-transform: uppercase; color: var(--ink-2)\">{{planHeading}}</h2>\n<sc-if value=\"{{hasPlan}}\" hint-placeholder-val=\"{{ true }}\">\n<ul style=\"{{planGridStyle}}\">\n<sc-for list=\"{{planItems}}\" as=\"p\" hint-placeholder-count=\"4\">\n<li><span class=\"sr\">{{p.sr}}</span><span aria-hidden=\"true\" style=\"display: block; font-size: 24px; line-height: 28px; letter-spacing: -0.03em; color: var(--ink)\">{{p.time}}</span><span aria-hidden=\"true\" style=\"display: block; margin-top: 4px; font-size: 15px; line-height: 20px; color: var(--ink-2)\">{{p.what}}</span></li>\n</sc-for>\n</ul>\n</sc-if>\n<sc-if value=\"{{hasDayNote}}\" hint-placeholder-val=\"{{ true }}\"><p style=\"{{dayNoteStyle}}\">{{dayNote}}</p></sc-if>\n</section>\n</sc-if>\n\n<sc-if value=\"{{leftNote}}\" hint-placeholder-val=\"{{ false }}\">\n<section aria-labelledby=\"m4-note-h\" style=\"position: absolute; left: 64px; top: 552px; width: 860px\">\n<h2 id=\"m4-note-h\" style=\"margin: 0; height: 20px; font-size: 12px; line-height: 20px; font-weight: 600; letter-spacing: 0.14em; text-transform: uppercase; color: var(--ink-2)\">{{noteHeading}}</h2>\n<p style=\"margin: 12px 0 0; padding-top: 16px; border-top: 1px solid var(--line); max-width: 780px; font-size: 20px; line-height: 28px; letter-spacing: -0.01em; color: var(--ink)\">{{noteText}}</p>\n</section>\n</sc-if>\n\n<sc-if value=\"{{rFollow}}\" hint-placeholder-val=\"{{ true }}\">\n<section id=\"m4-follow\" aria-labelledby=\"m4-follow-h\" style=\"position: absolute; left: 996px; top: 552px; width: 380px\">\n<h2 id=\"m4-follow-h\" style=\"margin: 0; height: 20px; font-size: 12px; line-height: 20px; font-weight: 600; letter-spacing: 0.14em; text-transform: uppercase; color: var(--ink-2)\">{{followHeading}}</h2>\n<sc-if value=\"{{fIdle}}\" hint-placeholder-val=\"{{ true }}\">\n<p style=\"margin: 8px 0 0; font-size: 15px; line-height: 22px; color: var(--ink)\">{{followPitch}}</p>\n<label for=\"m4-email\" style=\"display: block; margin-top: 10px; font-size: 13px; line-height: 18px; font-weight: 600; color: var(--ink)\">Email address</label>\n<div class=\"field\" style=\"{{fieldStyle}}\">\n<input id=\"m4-email\" type=\"email\" autocomplete=\"email\" placeholder=\"you@example.com\" value=\"{{email}}\" onChange=\"{{onEmail}}\" onKeyDown=\"{{onEmailKey}}\" aria-invalid=\"{{invalidStr}}\" aria-describedby=\"m4-email-help\" style=\"flex: 1 1 auto; min-width: 0; height: 100%; padding: 0 8px 0 18px; border: 0; border-radius: 999px; background: transparent; font-size: 15px\">\n<button type=\"button\" class=\"btn-soft\" onClick=\"{{submit}}\" style=\"flex: none; height: 38px; margin-right: 4px; padding: 0 16px; border: 1px solid transparent; border-radius: 999px; font-size: 14px; line-height: 20px; font-weight: 600; cursor: pointer\">{{submitLabel}}</button>\n</div>\n<p id=\"m4-email-help\" style=\"margin: 8px 0 0; font-size: 13px; line-height: 18px; color: var(--ink-3)\"><sc-if value=\"{{invalid}}\" hint-placeholder-val=\"{{ false }}\"><span style=\"display: block; color: var(--error)\">{{errorText}}</span></sc-if><span>{{trustText}}</span> <a class=\"link\" href=\"https://signalstudio.ie/privacy\" target=\"_blank\" rel=\"noopener\">Privacy</a></p>\n</sc-if>\n<sc-if value=\"{{fConfirm}}\" hint-placeholder-val=\"{{ false }}\">\n<p id=\"m4-confirm\" tabindex=\"-1\" style=\"margin: 8px 0 0; font-size: 15px; line-height: 22px; color: var(--ink)\">{{confirmLead}} <span style=\"font-weight: 600\">{{sender}}</span>, subject “{{subject}}”. Open it to start.</p>\n<div style=\"display: flex; align-items: center; gap: 12px; height: 48px; margin-top: 12px; padding: 0 5px 0 16px; border-radius: 999px; background: var(--chip)\">\n<svg width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" style=\"flex: none\"><rect x=\"3\" y=\"5.5\" width=\"18\" height=\"13\" rx=\"2.5\"></rect><path d=\"M4 7.5l8 5.5 8-5.5\"></path></svg>\n<span style=\"flex: 1 1 auto; min-width: 0; font-size: 14px; line-height: 20px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; color: var(--ink)\">Sent to <span style=\"font-weight: 600\">{{followName}}</span></span>\n<button id=\"m4-resend\" type=\"button\" class=\"btn-ghost\" onClick=\"{{resend}}\" style=\"flex: none; height: 38px; padding: 0 14px; border: 1px solid transparent; border-radius: 999px; font-size: 14px; line-height: 20px; color: var(--ink-2); cursor: pointer\">{{resendLabel}}</button>\n</div>\n<p style=\"margin: 8px 0 0; font-size: 14px; line-height: 20px; color: var(--ink-2)\">Wrong address? <button id=\"m4-change\" type=\"button\" class=\"link\" onClick=\"{{changeEmail}}\" style=\"padding: 0; border: 0; background: none; font-size: 14px; line-height: 20px; color: var(--ink); cursor: pointer\">Use a different email</button></p>\n</sc-if>\n<sc-if value=\"{{fFollowing}}\" hint-placeholder-val=\"{{ false }}\">\n<p style=\"margin: 8px 0 0; font-size: 15px; line-height: 22px; color: var(--ink)\">{{followingLine}}</p>\n<div style=\"display: flex; align-items: center; gap: 12px; height: 48px; margin-top: 12px; padding: 0 5px 0 14px; border-radius: 999px; background: var(--chip)\">\n<span style=\"flex: none; display: flex; align-items: center; justify-content: center; width: 22px; height: 22px; border-radius: 50%; background: var(--ink); color: var(--bg)\"><svg width=\"11\" height=\"11\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"3.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M5 12.5l4.5 4.5L19 7.5\"></path></svg></span>\n<span style=\"flex: 1 1 auto; min-width: 0; font-size: 14px; line-height: 20px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; color: var(--ink)\">Following as <span style=\"font-weight: 600\">{{followName}}</span></span>\n<button id=\"m4-unfollow\" type=\"button\" class=\"btn-ghost\" onClick=\"{{unfollow}}\" style=\"flex: none; height: 38px; padding: 0 14px; border: 1px solid transparent; border-radius: 999px; font-size: 14px; line-height: 20px; color: var(--ink-2); cursor: pointer\">Unfollow</button>\n</div>\n<sc-if value=\"{{hasNextEmailGuest}}\" hint-placeholder-val=\"{{ true }}\"><p style=\"margin: 8px 0 0; font-size: 13px; line-height: 18px; color: var(--ink-2)\">{{nextEmailGuest}}</p></sc-if>\n</sc-if>\n</section>\n</sc-if>\n\n<sc-if value=\"{{rGettingStage}}\" hint-placeholder-val=\"{{ false }}\">\n<section aria-labelledby=\"m4-get-h\" style=\"position: absolute; left: 996px; top: 552px; width: 380px\">\n<h2 id=\"m4-get-h\" style=\"margin: 0; height: 20px; font-size: 12px; line-height: 20px; font-weight: 600; letter-spacing: 0.14em; text-transform: uppercase; color: var(--ink-2)\">Getting there</h2>\n<p style=\"margin: 12px 0 0; padding-top: 16px; border-top: 1px solid var(--line); font-size: 15px; line-height: 22px; font-weight: 600; color: var(--ink)\"><a class=\"link\" href=\"{{mapsHref}}\" target=\"_blank\" rel=\"noopener\">{{placeName}}</a></p>\n<p style=\"margin: 0; font-size: 15px; line-height: 22px; color: var(--ink-2)\">{{addressLine}}</p>\n<sc-if value=\"{{hasTravelNote}}\" hint-placeholder-val=\"{{ true }}\"><p style=\"margin: 10px 0 0; font-size: 13px; line-height: 18px; color: var(--ink-2)\">{{travelNote}}</p></sc-if>\n</section>\n</sc-if>\n\n<sc-if value=\"{{rClosedStage}}\" hint-placeholder-val=\"{{ false }}\">\n<section aria-labelledby=\"m4-closed-h\" style=\"position: absolute; left: 996px; top: 552px; width: 380px\">\n<h2 id=\"m4-closed-h\" style=\"margin: 0; height: 20px; font-size: 12px; line-height: 20px; font-weight: 600; letter-spacing: 0.14em; text-transform: uppercase; color: var(--ink-2)\">{{closedHeading}}</h2>\n<p style=\"margin: 12px 0 0; padding-top: 16px; border-top: 1px solid var(--line); font-size: 15px; line-height: 22px; color: var(--ink)\">{{closedLine}}</p>\n<sc-if value=\"{{closedFollowing}}\" hint-placeholder-val=\"{{ false }}\"><p style=\"margin: 10px 0 0; font-size: 13px; line-height: 18px; color: var(--ink-2)\">{{closedSub}} <button id=\"m4-remove\" type=\"button\" class=\"link\" onClick=\"{{removeEmail}}\" style=\"padding: 0; border: 0; background: none; font-size: 13px; line-height: 18px; color: var(--ink); cursor: pointer\">Remove my email</button></p></sc-if>\n</section>\n</sc-if>\n\n<sc-if value=\"{{rOwner}}\" hint-placeholder-val=\"{{ false }}\">\n<section aria-labelledby=\"m4-own-h\" style=\"position: absolute; left: 996px; top: 552px; width: 380px\">\n<h2 id=\"m4-own-h\" style=\"margin: 0; height: 20px; font-size: 12px; line-height: 20px; font-weight: 600; letter-spacing: 0.14em; text-transform: uppercase; color: var(--ink-2)\">{{ownerHeading}}</h2>\n<p style=\"display: flex; align-items: baseline; gap: 8px; margin: 12px 0 0; padding-top: 14px; border-top: 1px solid var(--line)\"><span style=\"font-size: 24px; line-height: 28px; letter-spacing: -0.03em; color: var(--ink)\">{{followers}}</span><span style=\"font-size: 15px; line-height: 22px; color: var(--ink-2)\">{{followersText}}</span></p>\n<p style=\"margin: 10px 0 0; font-size: 14px; line-height: 20px; color: var(--ink)\">{{ownerLine1}}</p>\n<sc-if value=\"{{hasOwnerLine2}}\" hint-placeholder-val=\"{{ true }}\"><p style=\"margin: 8px 0 0; font-size: 13px; line-height: 18px; color: var(--ink-2)\">{{ownerLine2}}</p></sc-if>\n</section>\n</sc-if>\n\n<sc-if value=\"{{rRenew}}\" hint-placeholder-val=\"{{ false }}\">\n<section aria-labelledby=\"m4-renew-h\" style=\"position: absolute; left: 996px; top: 552px; width: 380px\">\n<h2 id=\"m4-renew-h\" style=\"margin: 0; height: 20px; font-size: 12px; line-height: 20px; font-weight: 600; letter-spacing: 0.14em; text-transform: uppercase; color: var(--ink-2)\">Next year</h2>\n<p style=\"margin: 12px 0 0; padding-top: 16px; border-top: 1px solid var(--line); font-size: 15px; line-height: 22px; font-weight: 600\"><a class=\"link\" href=\"{{renewHref}}\" target=\"_blank\" rel=\"noopener\">{{renewTitle}}</a></p>\n<p style=\"margin: 6px 0 0; font-size: 13px; line-height: 18px; color: var(--ink-2)\">{{renewNote}}</p>\n</section>\n</sc-if>\n</main>\n\n<footer style=\"position: absolute; left: 64px; top: 752px; width: 1312px; height: 58px; display: flex; align-items: center; justify-content: space-between; gap: 24px; border-top: 1px solid var(--line); font-size: 13px; line-height: 18px; color: var(--ink-2)\">\n<p style=\"display: flex; align-items: baseline; gap: 8px; margin: 0\">\n<sc-if value=\"{{hasCredit}}\" hint-placeholder-val=\"{{ true }}\"><span>{{giftLead}} <a class=\"link\" href=\"{{giftHref}}\" target=\"_blank\" rel=\"noopener\" style=\"font-weight: 600; color: var(--ink)\">{{giftName}}</a></span></sc-if>\n<sc-if value=\"{{hasReferral}}\" hint-placeholder-val=\"{{ false }}\"><span aria-hidden=\"true\">·</span><a class=\"link\" href=\"{{referralHref}}\" target=\"_blank\" rel=\"noopener\" style=\"color: var(--ink)\">{{referralText}}<span class=\"sr\"> {{referralSr}}</span></a></sc-if>\n</p>\n<p style=\"display: flex; align-items: baseline; gap: 8px; margin: 0\">\n<sc-if value=\"{{hasFooterUpdated}}\" hint-placeholder-val=\"{{ false }}\"><span>{{updatedText}}</span><span aria-hidden=\"true\">·</span></sc-if>\n<a href=\"{{signalUrl}}\" target=\"_blank\" rel=\"noopener\" style=\"display: inline-flex; align-items: baseline; gap: 5px\">Made with <span style=\"font-size: 14px; font-weight: 600; letter-spacing: -0.04em; color: var(--ink)\">signal<span style=\"color: var(--ink-3)\">.</span></span></a>\n</p>\n</footer>\n\n<sc-if value=\"{{allOpen}}\" hint-placeholder-val=\"{{ false }}\">\n<div aria-hidden=\"true\" style=\"position: absolute; left: 0; top: 0; width: 1440px; height: 810px; background: var(--scrim); z-index: 50\"></div>\n<div id=\"m4-all-dialog\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"m4-all-h\" class=\"pop\" onKeyDown=\"{{allKey}}\" style=\"position: absolute; left: 200px; top: 72px; width: 1040px; height: 666px; display: flex; flex-direction: column; border: 1px solid var(--line); border-radius: 20px; background: var(--surface); box-shadow: var(--shadow); z-index: 51\">\n<div style=\"display: flex; justify-content: space-between; align-items: center; height: 72px; padding: 0 16px 0 32px; border-bottom: 1px solid var(--line)\">\n<h2 id=\"m4-all-h\" style=\"margin: 0; font-size: 20px; line-height: 28px; font-weight: 600; letter-spacing: -0.02em\">All {{total}} dates</h2>\n<button id=\"m4-all-close\" type=\"button\" class=\"btn-ghost\" onClick=\"{{closeAll}}\" aria-label=\"Close\" style=\"display: flex; align-items: center; justify-content: center; width: 44px; height: 44px; border: 1px solid transparent; border-radius: 50%; color: var(--ink); cursor: pointer\"><svg width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" aria-hidden=\"true\"><path d=\"M6 6l12 12\"></path><path d=\"M18 6L6 18\"></path></svg></button>\n</div>\n<ol id=\"m4-all-list\" tabindex=\"0\" aria-label=\"{{allListLabel}}\" style=\"{{allListStyle}}\">\n<sc-for list=\"{{allRows}}\" as=\"a\" hint-placeholder-count=\"16\">\n<li style=\"display: grid; grid-template-columns: 112px minmax(0, 1fr) auto; align-items: center; column-gap: 12px; border-bottom: 1px solid var(--line)\">\n<span class=\"sr\">{{a.sr}}</span>\n<span aria-hidden=\"true\" style=\"font-size: 13px; line-height: 18px; color: var(--ink-3)\">{{a.date}}</span>\n<span aria-hidden=\"true\" style=\"{{a.titleStyle}}\">{{a.title}}</span>\n<span aria-hidden=\"true\" style=\"{{a.statusStyle}}\">{{a.status}}</span>\n</li>\n</sc-for>\n</ol>\n</div>\n</sc-if>\n\n</div>\n</sc-if>\n\n<sc-if value=\"{{isStack}}\" hint-placeholder-val=\"{{ false }}\">\n<div style=\"max-width: 680px; margin: 0 auto; padding: 0 20px\">\n\n<div onKeyDown=\"{{shareKey}}\">\n<header style=\"display: flex; align-items: center; justify-content: space-between; gap: 12px; height: 60px; border-bottom: 1px solid var(--line)\">\n<a href=\"{{markHref}}\" target=\"_blank\" rel=\"noopener\" aria-label=\"timeline. Made with Signal\" style=\"font-size: 18px; line-height: 24px; font-weight: 600; letter-spacing: -0.045em; color: var(--ink)\">timeline<span style=\"color: var(--accent)\">.</span></a>\n<div style=\"display: flex; align-items: center; gap: 6px\">\n<sc-if value=\"{{previewing}}\" hint-placeholder-val=\"{{ false }}\">\n<button id=\"m4-unpreview\" type=\"button\" class=\"btn-ghost\" onClick=\"{{endPreview}}\" style=\"height: 44px; padding: 0 12px; border: 1px solid transparent; border-radius: 999px; font-size: 15px; line-height: 20px; color: var(--ink-2); cursor: pointer\">Your view</button>\n</sc-if>\n<sc-if value=\"{{isOwner}}\" hint-placeholder-val=\"{{ false }}\">\n<a href=\"{{editHref}}\" class=\"btn-ghost\" style=\"display: inline-flex; align-items: center; height: 44px; padding: 0 12px; border: 1px solid transparent; border-radius: 999px; font-size: 15px; line-height: 20px; color: var(--ink)\">Edit</a>\n</sc-if>\n<div id=\"m4-share-wrap\">\n<button id=\"m4-share\" type=\"button\" class=\"btn-outline\" onClick=\"{{share}}\" aria-expanded=\"{{sharePopStr}}\" aria-controls=\"{{shareControls}}\" style=\"display: inline-flex; align-items: center; gap: 8px; height: 44px; padding: 0 16px 0 14px; border: 1px solid var(--edge); border-radius: 999px; font-size: 15px; line-height: 20px; cursor: pointer\">\n<sc-if value=\"{{notCopied}}\" hint-placeholder-val=\"{{ true }}\"><svg width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M12 3v12\"></path><path d=\"M7.5 7.5L12 3l4.5 4.5\"></path><path d=\"M8 11H6a1.5 1.5 0 0 0-1.5 1.5v7A1.5 1.5 0 0 0 6 21h12a1.5 1.5 0 0 0 1.5-1.5v-7A1.5 1.5 0 0 0 18 11h-2\"></path></svg></sc-if>\n<sc-if value=\"{{copied}}\" hint-placeholder-val=\"{{ false }}\"><svg width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M5 12.5l4.5 4.5L19 7.5\"></path></svg></sc-if>\n{{shareLabelShort}}\n</button>\n</div>\n<sc-if value=\"{{isOwner}}\" hint-placeholder-val=\"{{ false }}\">\n<div id=\"m4-acct-wrap\" style=\"position: relative\" onKeyDown=\"{{acctKey}}\" onBlur=\"{{acctBlur}}\">\n<button id=\"m4-acct\" type=\"button\" onClick=\"{{toggleAcct}}\" aria-haspopup=\"menu\" aria-expanded=\"{{acctOpenStr}}\" aria-label=\"{{acctLabel}}\" style=\"display: flex; align-items: center; justify-content: center; width: 44px; height: 44px; padding: 0; border: 1px solid transparent; border-radius: 50%; background: var(--chip); font-size: 15px; font-weight: 600; cursor: pointer\">{{initial}}</button>\n<sc-if value=\"{{acctOpen}}\" hint-placeholder-val=\"{{ false }}\">\n<div role=\"menu\" aria-label=\"Account\" class=\"pop\" style=\"position: absolute; right: 0; top: 52px; width: 230px; padding: 6px; border: 1px solid var(--line); border-radius: 16px; background: var(--surface); box-shadow: var(--shadow); z-index: 40\">\n<button id=\"m4-acct-1\" role=\"menuitem\" tabindex=\"-1\" type=\"button\" class=\"menu-item\" onClick=\"{{startPreview}}\" style=\"display: flex; align-items: center; width: 100%; height: 48px; padding: 0 12px; border: 1px solid transparent; border-radius: 10px; font-size: 15px; text-align: left; cursor: pointer\">Preview as a guest</button>\n<button id=\"m4-acct-2\" role=\"menuitem\" tabindex=\"-1\" type=\"button\" class=\"menu-item\" onClick=\"{{closeAcct}}\" style=\"display: flex; align-items: center; width: 100%; height: 48px; padding: 0 12px; border: 1px solid transparent; border-radius: 10px; font-size: 15px; text-align: left; color: var(--ink-2); cursor: pointer\">Sign out</button>\n</div>\n</sc-if>\n</div>\n</sc-if>\n</div>\n</header>\n<sc-if value=\"{{sharePopOpen}}\" hint-placeholder-val=\"{{ false }}\">\n<div id=\"m4-share-pop\" class=\"pop\" style=\"margin-top: 12px; padding: 16px 18px 18px; border: 1px solid var(--line); border-radius: 16px; background: var(--surface)\">\n<sc-if value=\"{{copied}}\" hint-placeholder-val=\"{{ true }}\"><p style=\"margin: 0; font-size: 15px; line-height: 22px; font-weight: 600\">Link copied</p></sc-if>\n<sc-if value=\"{{shareManual}}\" hint-placeholder-val=\"{{ false }}\">\n<label for=\"m4-share-url\" style=\"display: block; font-size: 15px; line-height: 22px; font-weight: 600\">Copy this link</label>\n<input id=\"m4-share-url\" type=\"text\" readonly=\"readonly\" value=\"{{shareUrl}}\" onChange=\"{{noop}}\" onFocus=\"{{selectAll}}\" style=\"width: 100%; height: 44px; margin-top: 8px; padding: 0 12px; border: 1px solid var(--edge); border-radius: 10px; background: var(--bg); font-size: 16px\">\n</sc-if>\n<p style=\"margin: 6px 0 0; font-size: 14px; line-height: 20px; color: var(--ink-2)\">{{shareNote}}</p>\n</div>\n</sc-if>\n</div>\n\n<main>\n<div style=\"padding-top: 28px\">\n<p style=\"margin: 0; font-size: 12px; line-height: 16px; font-weight: 600; letter-spacing: 0.14em; text-transform: uppercase; color: var(--ink-2)\">{{eyebrow}}</p>\n<h1 style=\"{{h1StackStyle}}\">{{title}}</h1>\n<p style=\"display: flex; flex-wrap: wrap; align-items: flex-end; column-gap: 14px; row-gap: 8px; margin: 20px 0 0\">\n<span class=\"sr\">{{countSr}}</span>\n<span aria-hidden=\"true\" style=\"{{bigStackStyle}}\">{{big}}</span>\n<span aria-hidden=\"true\" style=\"display: block; padding-bottom: 4px; font-size: 18px; line-height: 24px; letter-spacing: -0.01em; color: var(--ink)\"><span style=\"display: block\">{{unit1}}</span><span style=\"display: block\">{{unit2}}</span></span>\n</p>\n<p style=\"margin: 20px 0 0; font-size: 17px; line-height: 24px; font-weight: 600; color: var(--ink)\">{{heroDate}}</p>\n<sc-if value=\"{{heroPlaceOn}}\" hint-placeholder-val=\"{{ true }}\"><p style=\"margin: 2px 0 0; font-size: 16px; line-height: 24px; color: var(--ink-2)\"><a class=\"link\" href=\"{{mapsHref}}\" target=\"_blank\" rel=\"noopener\">{{place}}</a></p></sc-if>\n</div>\n\n<sc-if value=\"{{planFirst}}\" hint-placeholder-val=\"{{ false }}\">\n<section aria-labelledby=\"m4-plan-h\" style=\"margin-top: 28px; padding: 20px; border: 1px solid var(--line); border-radius: 20px\">\n<h2 id=\"m4-plan-h\" style=\"margin: 0; font-size: 12px; line-height: 16px; font-weight: 600; letter-spacing: 0.14em; text-transform: uppercase; color: var(--ink-2)\">{{planHeading}}</h2>\n<sc-if value=\"{{hasPlan}}\" hint-placeholder-val=\"{{ true }}\">\n<ul style=\"margin: 12px 0 0; padding: 0; list-style: none\">\n<sc-for list=\"{{planItems}}\" as=\"p\" hint-placeholder-count=\"4\">\n<li style=\"position: relative; display: grid; grid-template-columns: 84px minmax(0, 1fr); column-gap: 12px; align-items: baseline; padding: 10px 0; border-top: 1px solid var(--line)\"><span class=\"sr\">{{p.sr}}</span><span aria-hidden=\"true\" style=\"font-size: 16px; line-height: 24px; font-weight: 600; color: var(--ink)\">{{p.time}}</span><span aria-hidden=\"true\" style=\"font-size: 16px; line-height: 24px; color: var(--ink)\">{{p.what}}</span></li>\n</sc-for>\n</ul>\n</sc-if>\n<sc-if value=\"{{hasDayNote}}\" hint-placeholder-val=\"{{ true }}\"><p style=\"margin: 12px 0 0; font-size: 15px; line-height: 22px; color: var(--ink-2)\">{{dayNote}}</p></sc-if>\n<div style=\"margin-top: 16px; padding-top: 16px; border-top: 1px solid var(--line)\">\n<p style=\"margin: 0; font-size: 16px; line-height: 24px; font-weight: 600; color: var(--ink)\"><a class=\"link\" href=\"{{mapsHref}}\" target=\"_blank\" rel=\"noopener\">{{placeName}}</a></p>\n<p style=\"margin: 0; font-size: 15px; line-height: 22px; color: var(--ink-2)\">{{addressLine}}</p>\n<sc-if value=\"{{hasTravelNote}}\" hint-placeholder-val=\"{{ true }}\"><p style=\"margin: 8px 0 0; font-size: 14px; line-height: 20px; color: var(--ink-2)\">{{travelNote}}</p></sc-if>\n</div>\n<sc-if value=\"{{showCal}}\" hint-placeholder-val=\"{{ false }}\">\n<div id=\"m4-cal-wrap\" style=\"margin-top: 20px\" onKeyDown=\"{{calKey}}\" onBlur=\"{{calBlur}}\">\n<button id=\"m4-cal\" type=\"button\" class=\"btn-solid\" onClick=\"{{toggleCal}}\" aria-haspopup=\"menu\" aria-expanded=\"{{calOpenStr}}\" style=\"display: flex; align-items: center; justify-content: center; gap: 10px; width: 100%; height: 48px; padding: 0 20px; border: 1px solid transparent; border-radius: 999px; background: var(--btn); color: var(--btn-fg); font-size: 16px; line-height: 20px; font-weight: 600; cursor: pointer\">\n<sc-if value=\"{{calIdle}}\" hint-placeholder-val=\"{{ true }}\"><svg width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"3.5\" y=\"5\" width=\"17\" height=\"15.5\" rx=\"2.5\"></rect><path d=\"M3.5 10h17\"></path><path d=\"M8 3v4\"></path><path d=\"M16 3v4\"></path></svg></sc-if>\n<sc-if value=\"{{calFlashG}}\" hint-placeholder-val=\"{{ false }}\"><svg width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M14 4h6v6\"></path><path d=\"M20 4l-9 9\"></path><path d=\"M18 14v4.5A1.5 1.5 0 0 1 16.5 20h-11A1.5 1.5 0 0 1 4 18.5v-11A1.5 1.5 0 0 1 5.5 6H10\"></path></svg></sc-if>\n<sc-if value=\"{{calFlashD}}\" hint-placeholder-val=\"{{ false }}\"><svg width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M12 4v11\"></path><path d=\"M7.5 10.5L12 15l4.5-4.5\"></path><path d=\"M5 20h14\"></path></svg></sc-if>\n<sc-if value=\"{{calFlashC}}\" hint-placeholder-val=\"{{ false }}\"><svg width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M5 12.5l4.5 4.5L19 7.5\"></path></svg></sc-if>\n{{calLabel}}\n</button>\n<sc-if value=\"{{calOpen}}\" hint-placeholder-val=\"{{ false }}\">\n<div class=\"pop\" style=\"margin-top: 8px; padding: 6px; border: 1px solid var(--line); border-radius: 16px; background: var(--surface)\">\n<sc-if value=\"{{calMenuOn}}\" hint-placeholder-val=\"{{ true }}\">\n<div role=\"menu\" aria-label=\"{{calMenuLabel}}\" aria-describedby=\"m4-cal-note\">\n<sc-for list=\"{{calItems}}\" as=\"ci\" hint-placeholder-count=\"3\">\n<sc-if value=\"{{ci.isLink}}\" hint-placeholder-val=\"{{ true }}\"><a id=\"{{ci.id}}\" role=\"menuitem\" tabindex=\"-1\" class=\"menu-item\" href=\"{{ci.href}}\" target=\"{{ci.target}}\" rel=\"noopener\" download=\"{{ci.download}}\" onClick=\"{{ci.onPick}}\" style=\"display: flex; flex-direction: column; justify-content: center; min-height: 56px; padding: 6px 12px; border-radius: 10px\"><span style=\"font-size: 16px; line-height: 22px; color: var(--ink)\">{{ci.label}}</span><span style=\"font-size: 14px; line-height: 20px; color: var(--ink-3)\">{{ci.sub}}</span></a></sc-if>\n<sc-if value=\"{{ci.isButton}}\" hint-placeholder-val=\"{{ false }}\"><button id=\"{{ci.id}}\" role=\"menuitem\" tabindex=\"-1\" type=\"button\" class=\"menu-item\" onClick=\"{{ci.onPick}}\" style=\"display: flex; flex-direction: column; justify-content: center; width: 100%; min-height: 56px; padding: 6px 12px; border: 1px solid transparent; border-radius: 10px; text-align: left; cursor: pointer\"><span style=\"font-size: 16px; line-height: 22px; color: var(--ink)\">{{ci.label}}</span><span style=\"font-size: 14px; line-height: 20px; color: var(--ink-3)\">{{ci.sub}}</span></button></sc-if>\n</sc-for>\n</div>\n<p id=\"m4-cal-note\" style=\"margin: 6px 0 0; padding: 10px 12px 6px; border-top: 1px solid var(--line); font-size: 14px; line-height: 20px; color: var(--ink-3)\">{{calNote}}</p>\n<sc-if value=\"{{hasInAppNote}}\" hint-placeholder-val=\"{{ false }}\"><p style=\"margin: 0; padding: 0 12px 8px; font-size: 14px; line-height: 20px; color: var(--ink-2)\">{{inAppNote}}</p></sc-if>\n</sc-if>\n<sc-if value=\"{{calManual}}\" hint-placeholder-val=\"{{ false }}\">\n<div style=\"padding: 10px 12px 12px\">\n<label for=\"m4-cal-text\" style=\"display: block; font-size: 15px; line-height: 22px; font-weight: 600\">Copy this</label>\n<input id=\"m4-cal-text\" type=\"text\" readonly=\"readonly\" value=\"{{copyText}}\" onChange=\"{{noop}}\" onFocus=\"{{selectAll}}\" style=\"width: 100%; height: 44px; margin-top: 8px; padding: 0 12px; border: 1px solid var(--edge); border-radius: 10px; background: var(--bg); font-size: 16px\">\n</div>\n</sc-if>\n</div>\n</sc-if>\n</div>\n</sc-if>\n<sc-if value=\"{{showDirSolid}}\" hint-placeholder-val=\"{{ false }}\">\n<a href=\"{{mapsHref}}\" target=\"_blank\" rel=\"noopener\" class=\"btn-solid\" style=\"display: flex; align-items: center; justify-content: center; gap: 10px; height: 48px; margin-top: 20px; border: 1px solid transparent; border-radius: 999px; background: var(--btn); color: var(--btn-fg); font-size: 16px; line-height: 20px; font-weight: 600\"><svg width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0C18.5 15.4 12 21 12 21z\"></path><circle cx=\"12\" cy=\"10\" r=\"2.4\"></circle></svg>Get directions</a>\n</sc-if>\n<sc-if value=\"{{showDirOutline}}\" hint-placeholder-val=\"{{ false }}\">\n<a href=\"{{mapsHref}}\" target=\"_blank\" rel=\"noopener\" class=\"btn-outline\" style=\"display: flex; align-items: center; justify-content: center; gap: 10px; height: 48px; margin-top: 10px; border: 1px solid var(--edge); border-radius: 999px; font-size: 16px; line-height: 20px; font-weight: 600; color: var(--ink)\"><svg width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0C18.5 15.4 12 21 12 21z\"></path><circle cx=\"12\" cy=\"10\" r=\"2.4\"></circle></svg>Get directions</a>\n</sc-if>\n</section>\n</sc-if>\n\n<section aria-labelledby=\"m4-tl-h\" style=\"margin-top: 36px\">\n<div style=\"display: flex; justify-content: space-between; align-items: baseline; gap: 12px\">\n<h2 id=\"m4-tl-h\" style=\"flex: none; margin: 0; font-size: 12px; line-height: 16px; font-weight: 600; letter-spacing: 0.14em; text-transform: uppercase; color: var(--ink-2)\">{{listHeading}}</h2>\n<sc-if value=\"{{hasListMeta}}\" hint-placeholder-val=\"{{ true }}\"><p style=\"{{listMetaStyle}}\">{{listMeta}}</p></sc-if>\n</div>\n<ol id=\"m4-vlist\" style=\"margin: 12px 0 0; padding: 0; list-style: none\">\n<sc-for list=\"{{vrows}}\" as=\"v\" hint-placeholder-count=\"8\">\n<li style=\"display: grid; grid-template-columns: 52px 28px minmax(0, 1fr); column-gap: 12px\">\n<span aria-hidden=\"true\" style=\"padding-top: 13px; text-align: right; font-size: 13px; line-height: 18px; white-space: nowrap; color: var(--ink-3)\">{{v.date}}</span>\n<span aria-hidden=\"true\" style=\"position: relative\">\n<span class=\"{{v.topClass}}\" style=\"{{v.lineTop}}\"></span><span class=\"{{v.bottomClass}}\" style=\"{{v.lineBottom}}\"></span>\n<span style=\"position: absolute; left: 0; top: 8px; width: 28px; height: 28px; display: flex; align-items: center; justify-content: center\">\n<sc-if value=\"{{v.isDoneDot}}\" hint-placeholder-val=\"{{ false }}\"><span class=\"dot\" style=\"display: flex; align-items: center; justify-content: center; width: 14px; height: 14px; border-radius: 50%; background: var(--ink-3); color: var(--bg)\"><svg width=\"8\" height=\"8\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"3.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M5 12.5l4.5 4.5L19 7.5\"></path></svg></span></sc-if>\n<sc-if value=\"{{v.isPassed}}\" hint-placeholder-val=\"{{ false }}\"><span class=\"dot\" style=\"width: 12px; height: 12px; border-radius: 50%; background: var(--ink-3)\"></span></sc-if>\n<sc-if value=\"{{v.isNextDot}}\" hint-placeholder-val=\"{{ false }}\"><span class=\"pulse dot\" style=\"display: flex; align-items: center; justify-content: center; width: 28px; height: 28px; border-radius: 50%; border: 1.5px solid var(--accent); background: var(--bg)\"><span style=\"width: 14px; height: 14px; border-radius: 50%; background: var(--accent)\"></span></span></sc-if>\n<sc-if value=\"{{v.isTodo}}\" hint-placeholder-val=\"{{ true }}\"><span class=\"dot\" style=\"{{v.todoStyle}}\"></span></sc-if>\n<sc-if value=\"{{v.isFinal}}\" hint-placeholder-val=\"{{ false }}\"><span class=\"{{v.finalClass}}\" style=\"{{v.finalStyle}}\"><svg width=\"12\" height=\"12\" viewBox=\"0 0 24 24\" fill=\"currentColor\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M5 21V3.5\"></path><path d=\"M5 4h13l-3 4.5 3 4.5H5z\"></path></svg></span></sc-if>\n</span>\n</span>\n<span style=\"min-width: 0; padding: 11px 0 18px\">\n<sc-if value=\"{{v.isGroup}}\" hint-placeholder-val=\"{{ false }}\">\n<span style=\"display: flex; flex-wrap: wrap; align-items: baseline; column-gap: 10px\"><span style=\"font-size: 15px; line-height: 22px; color: var(--ink-2)\">{{v.groupText}}</span><button type=\"button\" class=\"link\" aria-expanded=\"{{v.expStr}}\" aria-controls=\"m4-vlist\" onClick=\"{{v.toggle}}\" style=\"display: inline-flex; align-items: center; min-height: 44px; margin: -11px 0; padding: 0 2px; border: 0; background: none; font-size: 15px; line-height: 22px; color: var(--ink); cursor: pointer\">{{v.toggleLabel}}<span class=\"sr\">{{v.toggleSr}}</span></button></span>\n</sc-if>\n<sc-if value=\"{{v.isRow}}\" hint-placeholder-val=\"{{ true }}\">\n<span class=\"sr\">{{v.sr}}</span>\n<span aria-hidden=\"true\" style=\"display: flex; flex-wrap: wrap; align-items: center; gap: 4px 8px\"><span style=\"{{v.titleStyle}}\">{{v.title}}</span><sc-if value=\"{{v.hasTag}}\" hint-placeholder-val=\"{{ false }}\"><span class=\"tag\" style=\"display: inline-flex; align-items: center; height: 22px; padding: 0 8px; border-radius: 999px; background: var(--accent-wash); color: var(--accent); font-size: 12px; line-height: 16px; font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase\">{{v.tag}}</span></sc-if><sc-if value=\"{{v.hasFy}}\" hint-placeholder-val=\"{{ false }}\"><span class=\"tag\" style=\"display: inline-flex; align-items: center; height: 22px; padding: 0 7px; border: 1.5px solid var(--ink); border-radius: 999px; color: var(--ink); font-size: 12px; line-height: 16px; font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase\">{{v.fyTag}}</span></sc-if></span>\n<sc-if value=\"{{v.hasSub}}\" hint-placeholder-val=\"{{ false }}\"><span aria-hidden=\"true\" style=\"{{v.subStyle}}\">{{v.sub}}</span></sc-if>\n</sc-if>\n</span>\n</li>\n</sc-for>\n</ol>\n</section>\n\n<sc-if value=\"{{planAfter}}\" hint-placeholder-val=\"{{ false }}\">\n<section aria-labelledby=\"m4-plan-h\" style=\"margin-top: 28px; padding: 20px; border: 1px solid var(--line); border-radius: 20px\">\n<h2 id=\"m4-plan-h\" style=\"margin: 0; font-size: 12px; line-height: 16px; font-weight: 600; letter-spacing: 0.14em; text-transform: uppercase; color: var(--ink-2)\">{{planHeading}}</h2>\n<sc-if value=\"{{hasPlan}}\" hint-placeholder-val=\"{{ true }}\">\n<ul style=\"margin: 12px 0 0; padding: 0; list-style: none\">\n<sc-for list=\"{{planItems}}\" as=\"p\" hint-placeholder-count=\"4\">\n<li style=\"position: relative; display: grid; grid-template-columns: 84px minmax(0, 1fr); column-gap: 12px; align-items: baseline; padding: 10px 0; border-top: 1px solid var(--line)\"><span class=\"sr\">{{p.sr}}</span><span aria-hidden=\"true\" style=\"font-size: 16px; line-height: 24px; font-weight: 600; color: var(--ink)\">{{p.time}}</span><span aria-hidden=\"true\" style=\"font-size: 16px; line-height: 24px; color: var(--ink)\">{{p.what}}</span></li>\n</sc-for>\n</ul>\n</sc-if>\n<sc-if value=\"{{hasDayNote}}\" hint-placeholder-val=\"{{ true }}\"><p style=\"margin: 12px 0 0; font-size: 15px; line-height: 22px; color: var(--ink-2)\">{{dayNote}}</p></sc-if>\n<div style=\"margin-top: 16px; padding-top: 16px; border-top: 1px solid var(--line)\">\n<p style=\"margin: 0; font-size: 16px; line-height: 24px; font-weight: 600; color: var(--ink)\"><a class=\"link\" href=\"{{mapsHref}}\" target=\"_blank\" rel=\"noopener\">{{placeName}}</a></p>\n<p style=\"margin: 0; font-size: 15px; line-height: 22px; color: var(--ink-2)\">{{addressLine}}</p>\n<sc-if value=\"{{hasTravelNote}}\" hint-placeholder-val=\"{{ true }}\"><p style=\"margin: 8px 0 0; font-size: 14px; line-height: 20px; color: var(--ink-2)\">{{travelNote}}</p></sc-if>\n</div>\n<sc-if value=\"{{showCal}}\" hint-placeholder-val=\"{{ false }}\">\n<div id=\"m4-cal-wrap\" style=\"margin-top: 20px\" onKeyDown=\"{{calKey}}\" onBlur=\"{{calBlur}}\">\n<button id=\"m4-cal\" type=\"button\" class=\"btn-solid\" onClick=\"{{toggleCal}}\" aria-haspopup=\"menu\" aria-expanded=\"{{calOpenStr}}\" style=\"display: flex; align-items: center; justify-content: center; gap: 10px; width: 100%; height: 48px; padding: 0 20px; border: 1px solid transparent; border-radius: 999px; background: var(--btn); color: var(--btn-fg); font-size: 16px; line-height: 20px; font-weight: 600; cursor: pointer\">\n<sc-if value=\"{{calIdle}}\" hint-placeholder-val=\"{{ true }}\"><svg width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"3.5\" y=\"5\" width=\"17\" height=\"15.5\" rx=\"2.5\"></rect><path d=\"M3.5 10h17\"></path><path d=\"M8 3v4\"></path><path d=\"M16 3v4\"></path></svg></sc-if>\n<sc-if value=\"{{calFlashG}}\" hint-placeholder-val=\"{{ false }}\"><svg width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M14 4h6v6\"></path><path d=\"M20 4l-9 9\"></path><path d=\"M18 14v4.5A1.5 1.5 0 0 1 16.5 20h-11A1.5 1.5 0 0 1 4 18.5v-11A1.5 1.5 0 0 1 5.5 6H10\"></path></svg></sc-if>\n<sc-if value=\"{{calFlashD}}\" hint-placeholder-val=\"{{ false }}\"><svg width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M12 4v11\"></path><path d=\"M7.5 10.5L12 15l4.5-4.5\"></path><path d=\"M5 20h14\"></path></svg></sc-if>\n<sc-if value=\"{{calFlashC}}\" hint-placeholder-val=\"{{ false }}\"><svg width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M5 12.5l4.5 4.5L19 7.5\"></path></svg></sc-if>\n{{calLabel}}\n</button>\n<sc-if value=\"{{calOpen}}\" hint-placeholder-val=\"{{ false }}\">\n<div class=\"pop\" style=\"margin-top: 8px; padding: 6px; border: 1px solid var(--line); border-radius: 16px; background: var(--surface)\">\n<sc-if value=\"{{calMenuOn}}\" hint-placeholder-val=\"{{ true }}\">\n<div role=\"menu\" aria-label=\"{{calMenuLabel}}\" aria-describedby=\"m4-cal-note\">\n<sc-for list=\"{{calItems}}\" as=\"ci\" hint-placeholder-count=\"3\">\n<sc-if value=\"{{ci.isLink}}\" hint-placeholder-val=\"{{ true }}\"><a id=\"{{ci.id}}\" role=\"menuitem\" tabindex=\"-1\" class=\"menu-item\" href=\"{{ci.href}}\" target=\"{{ci.target}}\" rel=\"noopener\" download=\"{{ci.download}}\" onClick=\"{{ci.onPick}}\" style=\"display: flex; flex-direction: column; justify-content: center; min-height: 56px; padding: 6px 12px; border-radius: 10px\"><span style=\"font-size: 16px; line-height: 22px; color: var(--ink)\">{{ci.label}}</span><span style=\"font-size: 14px; line-height: 20px; color: var(--ink-3)\">{{ci.sub}}</span></a></sc-if>\n<sc-if value=\"{{ci.isButton}}\" hint-placeholder-val=\"{{ false }}\"><button id=\"{{ci.id}}\" role=\"menuitem\" tabindex=\"-1\" type=\"button\" class=\"menu-item\" onClick=\"{{ci.onPick}}\" style=\"display: flex; flex-direction: column; justify-content: center; width: 100%; min-height: 56px; padding: 6px 12px; border: 1px solid transparent; border-radius: 10px; text-align: left; cursor: pointer\"><span style=\"font-size: 16px; line-height: 22px; color: var(--ink)\">{{ci.label}}</span><span style=\"font-size: 14px; line-height: 20px; color: var(--ink-3)\">{{ci.sub}}</span></button></sc-if>\n</sc-for>\n</div>\n<p id=\"m4-cal-note\" style=\"margin: 6px 0 0; padding: 10px 12px 6px; border-top: 1px solid var(--line); font-size: 14px; line-height: 20px; color: var(--ink-3)\">{{calNote}}</p>\n<sc-if value=\"{{hasInAppNote}}\" hint-placeholder-val=\"{{ false }}\"><p style=\"margin: 0; padding: 0 12px 8px; font-size: 14px; line-height: 20px; color: var(--ink-2)\">{{inAppNote}}</p></sc-if>\n</sc-if>\n<sc-if value=\"{{calManual}}\" hint-placeholder-val=\"{{ false }}\">\n<div style=\"padding: 10px 12px 12px\">\n<label for=\"m4-cal-text\" style=\"display: block; font-size: 15px; line-height: 22px; font-weight: 600\">Copy this</label>\n<input id=\"m4-cal-text\" type=\"text\" readonly=\"readonly\" value=\"{{copyText}}\" onChange=\"{{noop}}\" onFocus=\"{{selectAll}}\" style=\"width: 100%; height: 44px; margin-top: 8px; padding: 0 12px; border: 1px solid var(--edge); border-radius: 10px; background: var(--bg); font-size: 16px\">\n</div>\n</sc-if>\n</div>\n</sc-if>\n</div>\n</sc-if>\n<sc-if value=\"{{showDirSolid}}\" hint-placeholder-val=\"{{ false }}\">\n<a href=\"{{mapsHref}}\" target=\"_blank\" rel=\"noopener\" class=\"btn-solid\" style=\"display: flex; align-items: center; justify-content: center; gap: 10px; height: 48px; margin-top: 20px; border: 1px solid transparent; border-radius: 999px; background: var(--btn); color: var(--btn-fg); font-size: 16px; line-height: 20px; font-weight: 600\"><svg width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0C18.5 15.4 12 21 12 21z\"></path><circle cx=\"12\" cy=\"10\" r=\"2.4\"></circle></svg>Get directions</a>\n</sc-if>\n<sc-if value=\"{{showDirOutline}}\" hint-placeholder-val=\"{{ false }}\">\n<a href=\"{{mapsHref}}\" target=\"_blank\" rel=\"noopener\" class=\"btn-outline\" style=\"display: flex; align-items: center; justify-content: center; gap: 10px; height: 48px; margin-top: 10px; border: 1px solid var(--edge); border-radius: 999px; font-size: 16px; line-height: 20px; font-weight: 600; color: var(--ink)\"><svg width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0C18.5 15.4 12 21 12 21z\"></path><circle cx=\"12\" cy=\"10\" r=\"2.4\"></circle></svg>Get directions</a>\n</sc-if>\n</section>\n</sc-if>\n\n<sc-if value=\"{{showActionCard}}\" hint-placeholder-val=\"{{ true }}\">\n<section aria-label=\"{{actionLabel}}\" style=\"margin-top: 28px; padding: 20px; border: 1px solid var(--line); border-radius: 20px\">\n<sc-if value=\"{{showProgress}}\" hint-placeholder-val=\"{{ true }}\">\n<p aria-hidden=\"true\" style=\"margin: 0; font-size: 14px; line-height: 20px; color: var(--ink-2)\">{{progressText}}</p>\n<div role=\"progressbar\" aria-label=\"{{progressLabel}}\" aria-valuemin=\"0\" aria-valuemax=\"{{total}}\" aria-valuenow=\"{{doneCount}}\" aria-valuetext=\"{{progressText}}\" style=\"position: relative; height: 4px; margin-top: 8px; border-radius: 2px; background: var(--track); overflow: hidden\"><span class=\"bar-fill\" style=\"{{barStyle}}\"></span></div>\n</sc-if>\n<sc-if value=\"{{showCal}}\" hint-placeholder-val=\"{{ true }}\">\n<div id=\"m4-cal-wrap\" style=\"margin-top: 20px\" onKeyDown=\"{{calKey}}\" onBlur=\"{{calBlur}}\">\n<button id=\"m4-cal\" type=\"button\" class=\"btn-solid\" onClick=\"{{toggleCal}}\" aria-haspopup=\"menu\" aria-expanded=\"{{calOpenStr}}\" style=\"display: flex; align-items: center; justify-content: center; gap: 10px; width: 100%; height: 48px; padding: 0 20px; border: 1px solid transparent; border-radius: 999px; background: var(--btn); color: var(--btn-fg); font-size: 16px; line-height: 20px; font-weight: 600; cursor: pointer\">\n<sc-if value=\"{{calIdle}}\" hint-placeholder-val=\"{{ true }}\"><svg width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"3.5\" y=\"5\" width=\"17\" height=\"15.5\" rx=\"2.5\"></rect><path d=\"M3.5 10h17\"></path><path d=\"M8 3v4\"></path><path d=\"M16 3v4\"></path></svg></sc-if>\n<sc-if value=\"{{calFlashG}}\" hint-placeholder-val=\"{{ false }}\"><svg width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M14 4h6v6\"></path><path d=\"M20 4l-9 9\"></path><path d=\"M18 14v4.5A1.5 1.5 0 0 1 16.5 20h-11A1.5 1.5 0 0 1 4 18.5v-11A1.5 1.5 0 0 1 5.5 6H10\"></path></svg></sc-if>\n<sc-if value=\"{{calFlashD}}\" hint-placeholder-val=\"{{ false }}\"><svg width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M12 4v11\"></path><path d=\"M7.5 10.5L12 15l4.5-4.5\"></path><path d=\"M5 20h14\"></path></svg></sc-if>\n<sc-if value=\"{{calFlashC}}\" hint-placeholder-val=\"{{ false }}\"><svg width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M5 12.5l4.5 4.5L19 7.5\"></path></svg></sc-if>\n{{calLabel}}\n</button>\n<sc-if value=\"{{calOpen}}\" hint-placeholder-val=\"{{ false }}\">\n<div class=\"pop\" style=\"margin-top: 8px; padding: 6px; border: 1px solid var(--line); border-radius: 16px; background: var(--surface)\">\n<sc-if value=\"{{calMenuOn}}\" hint-placeholder-val=\"{{ true }}\">\n<div role=\"menu\" aria-label=\"{{calMenuLabel}}\" aria-describedby=\"m4-cal-note\">\n<sc-for list=\"{{calItems}}\" as=\"ci\" hint-placeholder-count=\"3\">\n<sc-if value=\"{{ci.isLink}}\" hint-placeholder-val=\"{{ true }}\"><a id=\"{{ci.id}}\" role=\"menuitem\" tabindex=\"-1\" class=\"menu-item\" href=\"{{ci.href}}\" target=\"{{ci.target}}\" rel=\"noopener\" download=\"{{ci.download}}\" onClick=\"{{ci.onPick}}\" style=\"display: flex; flex-direction: column; justify-content: center; min-height: 56px; padding: 6px 12px; border-radius: 10px\"><span style=\"font-size: 16px; line-height: 22px; color: var(--ink)\">{{ci.label}}</span><span style=\"font-size: 14px; line-height: 20px; color: var(--ink-3)\">{{ci.sub}}</span></a></sc-if>\n<sc-if value=\"{{ci.isButton}}\" hint-placeholder-val=\"{{ false }}\"><button id=\"{{ci.id}}\" role=\"menuitem\" tabindex=\"-1\" type=\"button\" class=\"menu-item\" onClick=\"{{ci.onPick}}\" style=\"display: flex; flex-direction: column; justify-content: center; width: 100%; min-height: 56px; padding: 6px 12px; border: 1px solid transparent; border-radius: 10px; text-align: left; cursor: pointer\"><span style=\"font-size: 16px; line-height: 22px; color: var(--ink)\">{{ci.label}}</span><span style=\"font-size: 14px; line-height: 20px; color: var(--ink-3)\">{{ci.sub}}</span></button></sc-if>\n</sc-for>\n</div>\n<p id=\"m4-cal-note\" style=\"margin: 6px 0 0; padding: 10px 12px 6px; border-top: 1px solid var(--line); font-size: 14px; line-height: 20px; color: var(--ink-3)\">{{calNote}}</p>\n<sc-if value=\"{{hasInAppNote}}\" hint-placeholder-val=\"{{ false }}\"><p style=\"margin: 0; padding: 0 12px 8px; font-size: 14px; line-height: 20px; color: var(--ink-2)\">{{inAppNote}}</p></sc-if>\n</sc-if>\n<sc-if value=\"{{calManual}}\" hint-placeholder-val=\"{{ false }}\">\n<div style=\"padding: 10px 12px 12px\">\n<label for=\"m4-cal-text\" style=\"display: block; font-size: 15px; line-height: 22px; font-weight: 600\">Copy this</label>\n<input id=\"m4-cal-text\" type=\"text\" readonly=\"readonly\" value=\"{{copyText}}\" onChange=\"{{noop}}\" onFocus=\"{{selectAll}}\" style=\"width: 100%; height: 44px; margin-top: 8px; padding: 0 12px; border: 1px solid var(--edge); border-radius: 10px; background: var(--bg); font-size: 16px\">\n</div>\n</sc-if>\n</div>\n</sc-if>\n</div>\n</sc-if>\n</section>\n</sc-if>\n\n<sc-if value=\"{{showForYouBlock}}\" hint-placeholder-val=\"{{ true }}\">\n<section aria-labelledby=\"m4-fy-h\" style=\"margin-top: 32px\">\n<h2 id=\"m4-fy-h\" style=\"margin: 0; font-size: 12px; line-height: 16px; font-weight: 600; letter-spacing: 0.14em; text-transform: uppercase; color: var(--ink-2)\">{{fyHeading}}</h2>\n<ul style=\"margin: 12px 0 0; padding: 0; list-style: none\">\n<sc-for list=\"{{fyRows}}\" as=\"f\" hint-placeholder-count=\"1\">\n<li style=\"position: relative; display: grid; grid-template-columns: 60px minmax(0, 1fr); column-gap: 14px; padding: 14px 0; border-top: 1px solid var(--line)\">\n<span class=\"sr\">{{f.sr}}</span>\n<span aria-hidden=\"true\" style=\"display: flex; flex-direction: column\"><span style=\"font-size: 24px; line-height: 28px; letter-spacing: -0.03em; color: var(--ink)\">{{f.num}}</span><span style=\"font-size: 13px; line-height: 18px; color: var(--ink-3)\">{{f.unit}}</span></span>\n<span style=\"min-width: 0\">\n<span aria-hidden=\"true\" style=\"display: block; font-size: 16px; line-height: 22px; font-weight: 600; color: var(--ink)\">{{f.title}}</span>\n<span aria-hidden=\"true\" style=\"display: block; margin-top: 2px; font-size: 14px; line-height: 20px; color: var(--ink-3)\">{{f.date}}</span>\n<sc-if value=\"{{f.hasNote}}\" hint-placeholder-val=\"{{ true }}\"><span aria-hidden=\"true\" style=\"display: block; margin-top: 6px; font-size: 15px; line-height: 22px; color: var(--ink)\">{{f.note}}</span></sc-if>\n<sc-if value=\"{{f.hasRemindText}}\" hint-placeholder-val=\"{{ false }}\"><span style=\"display: block; margin-top: 8px; font-size: 14px; line-height: 20px; color: var(--ink-2)\">{{f.remindText}}</span></sc-if>\n<sc-if value=\"{{f.hasRemindLink}}\" hint-placeholder-val=\"{{ true }}\"><button type=\"button\" class=\"link\" onClick=\"{{f.goFollow}}\" style=\"display: inline-flex; align-items: center; min-height: 44px; margin-top: 2px; padding: 0; border: 0; background: none; font-size: 15px; line-height: 22px; color: var(--ink); cursor: pointer\">{{f.remindLink}}</button></sc-if>\n</span>\n</li>\n</sc-for>\n</ul>\n</section>\n</sc-if>\n\n<sc-if value=\"{{showStackNote}}\" hint-placeholder-val=\"{{ false }}\">\n<section aria-labelledby=\"m4-note-h\" style=\"margin-top: 32px\">\n<h2 id=\"m4-note-h\" style=\"margin: 0; font-size: 12px; line-height: 16px; font-weight: 600; letter-spacing: 0.14em; text-transform: uppercase; color: var(--ink-2)\">{{noteHeading}}</h2>\n<p style=\"margin: 12px 0 0; padding-top: 16px; border-top: 1px solid var(--line); font-size: 18px; line-height: 27px; color: var(--ink)\">{{noteText}}</p>\n</section>\n</sc-if>\n\n<sc-if value=\"{{rFollow}}\" hint-placeholder-val=\"{{ true }}\">\n<section id=\"m4-follow\" aria-labelledby=\"m4-follow-h\" style=\"margin-top: 32px; padding-top: 28px; border-top: 1px solid var(--line)\">\n<h2 id=\"m4-follow-h\" style=\"margin: 0; font-size: 12px; line-height: 16px; font-weight: 600; letter-spacing: 0.14em; text-transform: uppercase; color: var(--ink-2)\">{{followHeading}}</h2>\n<sc-if value=\"{{fIdle}}\" hint-placeholder-val=\"{{ true }}\">\n<p style=\"margin: 10px 0 0; font-size: 16px; line-height: 24px; color: var(--ink)\">{{followPitch}}</p>\n<label for=\"m4-email\" style=\"display: block; margin-top: 16px; font-size: 14px; line-height: 20px; font-weight: 600; color: var(--ink)\">Email address</label>\n<input id=\"m4-email\" type=\"email\" autocomplete=\"email\" placeholder=\"you@example.com\" value=\"{{email}}\" onChange=\"{{onEmail}}\" onKeyDown=\"{{onEmailKey}}\" aria-invalid=\"{{invalidStr}}\" aria-describedby=\"m4-email-help\" class=\"field\" style=\"{{fieldStackStyle}}\">\n<p id=\"m4-email-help\" style=\"margin: 8px 0 0; font-size: 14px; line-height: 20px; color: var(--ink-3)\"><sc-if value=\"{{invalid}}\" hint-placeholder-val=\"{{ false }}\"><span style=\"display: block; color: var(--error)\">{{errorText}}</span></sc-if><span>{{trustText}}</span> <a class=\"link\" href=\"https://signalstudio.ie/privacy\" target=\"_blank\" rel=\"noopener\">Privacy</a></p>\n<button type=\"button\" class=\"btn-outline\" onClick=\"{{submit}}\" style=\"width: 100%; height: 48px; margin-top: 12px; border: 1px solid var(--edge); border-radius: 999px; font-size: 16px; line-height: 20px; font-weight: 600; cursor: pointer\">{{submitLabel}}</button>\n</sc-if>\n<sc-if value=\"{{fConfirm}}\" hint-placeholder-val=\"{{ false }}\">\n<p id=\"m4-confirm\" tabindex=\"-1\" style=\"margin: 10px 0 0; font-size: 16px; line-height: 24px; color: var(--ink)\">{{confirmLead}} <span style=\"font-weight: 600\">{{sender}}</span>, subject “{{subject}}”. Open it to start.</p>\n<div style=\"display: flex; align-items: center; gap: 12px; min-height: 52px; margin-top: 16px; padding: 4px 5px 4px 16px; border-radius: 999px; background: var(--chip)\">\n<svg width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" style=\"flex: none\"><rect x=\"3\" y=\"5.5\" width=\"18\" height=\"13\" rx=\"2.5\"></rect><path d=\"M4 7.5l8 5.5 8-5.5\"></path></svg>\n<span style=\"flex: 1 1 auto; min-width: 0; font-size: 15px; line-height: 20px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; color: var(--ink)\">Sent to <span style=\"font-weight: 600\">{{followName}}</span></span>\n<button id=\"m4-resend\" type=\"button\" class=\"btn-ghost\" onClick=\"{{resend}}\" style=\"flex: none; height: 44px; padding: 0 14px; border: 1px solid transparent; border-radius: 999px; font-size: 15px; line-height: 20px; color: var(--ink-2); cursor: pointer\">{{resendLabel}}</button>\n</div>\n<p style=\"margin: 10px 0 0; font-size: 15px; line-height: 22px; color: var(--ink-2)\">Wrong address? <button id=\"m4-change\" type=\"button\" class=\"link\" onClick=\"{{changeEmail}}\" style=\"display: inline-flex; align-items: center; min-height: 44px; margin: -11px 0; padding: 0; border: 0; background: none; font-size: 15px; line-height: 22px; color: var(--ink); cursor: pointer\">Use a different email</button></p>\n</sc-if>\n<sc-if value=\"{{fFollowing}}\" hint-placeholder-val=\"{{ false }}\">\n<p style=\"margin: 10px 0 0; font-size: 16px; line-height: 24px; color: var(--ink)\">{{followingLine}}</p>\n<div style=\"display: flex; align-items: center; gap: 12px; min-height: 52px; margin-top: 16px; padding: 4px 5px 4px 14px; border-radius: 999px; background: var(--chip)\">\n<span style=\"flex: none; display: flex; align-items: center; justify-content: center; width: 22px; height: 22px; border-radius: 50%; background: var(--ink); color: var(--bg)\"><svg width=\"11\" height=\"11\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"3.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M5 12.5l4.5 4.5L19 7.5\"></path></svg></span>\n<span style=\"flex: 1 1 auto; min-width: 0; font-size: 15px; line-height: 20px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--ink)\">Following as <span style=\"font-weight: 600\">{{followName}}</span></span>\n<button id=\"m4-unfollow\" type=\"button\" class=\"btn-ghost\" onClick=\"{{unfollow}}\" style=\"flex: none; height: 44px; padding: 0 14px; border: 1px solid transparent; border-radius: 999px; font-size: 15px; line-height: 20px; color: var(--ink-2); cursor: pointer\">Unfollow</button>\n</div>\n<sc-if value=\"{{hasNextEmailGuest}}\" hint-placeholder-val=\"{{ true }}\"><p style=\"margin: 10px 0 0; font-size: 14px; line-height: 20px; color: var(--ink-2)\">{{nextEmailGuest}}</p></sc-if>\n</sc-if>\n</section>\n</sc-if>\n\n<sc-if value=\"{{stackClosed}}\" hint-placeholder-val=\"{{ false }}\">\n<section aria-labelledby=\"m4-closed-h\" style=\"margin-top: 32px; padding-top: 28px; border-top: 1px solid var(--line)\">\n<h2 id=\"m4-closed-h\" style=\"margin: 0; font-size: 12px; line-height: 16px; font-weight: 600; letter-spacing: 0.14em; text-transform: uppercase; color: var(--ink-2)\">Email updates</h2>\n<p style=\"margin: 10px 0 0; font-size: 16px; line-height: 24px; color: var(--ink)\">{{closedSub}}</p>\n<button id=\"m4-remove\" type=\"button\" class=\"link\" onClick=\"{{removeEmail}}\" style=\"display: inline-flex; align-items: center; min-height: 44px; margin-top: 4px; padding: 0; border: 0; background: none; font-size: 15px; line-height: 22px; color: var(--ink); cursor: pointer\">Remove my email</button>\n</section>\n</sc-if>\n\n<sc-if value=\"{{rOwner}}\" hint-placeholder-val=\"{{ false }}\">\n<section aria-labelledby=\"m4-own-h\" style=\"margin-top: 32px; padding-top: 28px; border-top: 1px solid var(--line)\">\n<h2 id=\"m4-own-h\" style=\"margin: 0; font-size: 12px; line-height: 16px; font-weight: 600; letter-spacing: 0.14em; text-transform: uppercase; color: var(--ink-2)\">{{ownerHeading}}</h2>\n<p style=\"display: flex; align-items: baseline; gap: 8px; margin: 12px 0 0\"><span style=\"font-size: 24px; line-height: 28px; letter-spacing: -0.03em; color: var(--ink)\">{{followers}}</span><span style=\"font-size: 16px; line-height: 24px; color: var(--ink-2)\">{{followersText}}</span></p>\n<p style=\"margin: 8px 0 0; font-size: 15px; line-height: 22px; color: var(--ink)\">{{ownerLine1}}</p>\n<sc-if value=\"{{hasOwnerLine2}}\" hint-placeholder-val=\"{{ true }}\"><p style=\"margin: 6px 0 0; font-size: 14px; line-height: 20px; color: var(--ink-2)\">{{ownerLine2}}</p></sc-if>\n</section>\n</sc-if>\n\n<sc-if value=\"{{rRenew}}\" hint-placeholder-val=\"{{ false }}\">\n<section aria-labelledby=\"m4-renew-h\" style=\"margin-top: 32px; padding-top: 28px; border-top: 1px solid var(--line)\">\n<h2 id=\"m4-renew-h\" style=\"margin: 0; font-size: 12px; line-height: 16px; font-weight: 600; letter-spacing: 0.14em; text-transform: uppercase; color: var(--ink-2)\">Next year</h2>\n<p style=\"margin: 10px 0 0; font-size: 16px; line-height: 24px; font-weight: 600\"><a class=\"link\" href=\"{{renewHref}}\" target=\"_blank\" rel=\"noopener\">{{renewTitle}}</a></p>\n<p style=\"margin: 6px 0 0; font-size: 14px; line-height: 20px; color: var(--ink-2)\">{{renewNote}}</p>\n</section>\n</sc-if>\n</main>\n\n<footer style=\"display: flex; flex-direction: column; gap: 8px; margin-top: 40px; padding: 20px 0 40px; border-top: 1px solid var(--line); font-size: 14px; line-height: 20px; color: var(--ink-2)\">\n<sc-if value=\"{{hasCreditLine}}\" hint-placeholder-val=\"{{ true }}\">\n<p style=\"display: flex; flex-wrap: wrap; align-items: baseline; gap: 8px; margin: 0\"><sc-if value=\"{{hasCredit}}\" hint-placeholder-val=\"{{ true }}\"><span>{{giftLead}} <a class=\"link\" href=\"{{giftHref}}\" target=\"_blank\" rel=\"noopener\" style=\"font-weight: 600; color: var(--ink)\">{{giftName}}</a></span></sc-if><sc-if value=\"{{hasReferral}}\" hint-placeholder-val=\"{{ false }}\"><span aria-hidden=\"true\">·</span><a class=\"link\" href=\"{{referralHref}}\" target=\"_blank\" rel=\"noopener\" style=\"color: var(--ink)\">{{referralText}}<span class=\"sr\"> {{referralSr}}</span></a></sc-if></p>\n</sc-if>\n<p style=\"margin: 0\"><a href=\"{{signalUrl}}\" target=\"_blank\" rel=\"noopener\" style=\"display: inline-flex; align-items: baseline; gap: 5px\">Made with <span style=\"font-size: 15px; font-weight: 600; letter-spacing: -0.04em; color: var(--ink)\">signal<span style=\"color: var(--ink-3)\">.</span></span></a></p>\n</footer>\n\n</div>\n</sc-if>\n</div>\n";

      // The logic class sees these names in place of the real browser objects, so it can measure text and
      // nothing else: no storage, no clipboard, no downloads, no timers, no listeners.
      function m4Logic(env) {
        var window = env.window, document = env.document, navigator = env.navigator, URL = env.URL, Blob = env.Blob, setTimeout = env.setTimeout, clearTimeout = env.clearTimeout;
        function DCLogic(props) { this.props = props || {}; this.state = null; }
        DCLogic.prototype.setState = function (patch) { this.state = Object.assign({}, this.state, typeof patch === 'function' ? patch(this.state, this.props) : patch); };
        DCLogic.prototype.forceUpdate = function () {};
        void window; void document; void navigator; void URL; void Blob; void setTimeout; void clearTimeout;
        class Component extends DCLogic {
      componentDidMount() {
        this._timers = {};
        this._dpr0 = window.devicePixelRatio || 1;
        this._fit = () => this.setState({ vw: window.innerWidth || 1440, vh: window.innerHeight || 810, zoomed: this.detectZoom() });
        this._fit();
        window.addEventListener('resize', this._fit);
        this._vis = () => { if (!document.hidden) this.forceUpdate(); };
        try { document.addEventListener('visibilitychange', this._vis); } catch (e) {}
        this.armMidnight();
        this.restoreFollow();
        this.noteVisit();
        try { if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { this._fontsReady = true; this.forceUpdate(); }); } catch (e) {}
      }
      componentDidUpdate(prev) {
        if (prev.preset !== this.props.preset || prev.follow !== this.props.follow || prev.previewDate !== this.props.previewDate) this.restoreFollow();
      }
      componentWillUnmount() {
        window.removeEventListener('resize', this._fit);
        try { document.removeEventListener('visibilitychange', this._vis); } catch (e) {}
        const t = this._timers || {};
        Object.keys(t).forEach((k) => clearTimeout(t[k]));
        if (this._icsHref) { try { URL.revokeObjectURL(this._icsHref); } catch (e) {} }
      }
      later(key, ms, fn) {
        this._timers = this._timers || {};
        clearTimeout(this._timers[key]);
        if (fn) this._timers[key] = setTimeout(fn, ms);
      }
      armMidnight() {
        const n = new Date();
        const next = new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1, 0, 0, 5);
        this.later('midnight', Math.max(1000, next.getTime() - n.getTime()), () => { this.forceUpdate(); this.armMidnight(); });
      }
      detectZoom() {
        const dpr = window.devicePixelRatio || 1;
        let zoomed = dpr > (this._dpr0 || 1) * 1.04;
        let top = false;
        try { top = window.top === window; } catch (e) { top = false; }
        if (top) {
          const usual = [1, 1.25, 1.5, 1.75, 2, 2.25, 2.5, 3, 3.5, 4];
          if (!usual.some((u) => Math.abs(u - dpr) < 0.02)) zoomed = true;
          const ow = window.outerWidth || 0;
          const iw = window.innerWidth || 0;
          if (ow && iw && ow / iw > 1.15) zoomed = true;
        }
        return zoomed;
      }
      focusId(id) {
        setTimeout(() => { const el = document.getElementById(id); if (el) el.focus(); }, 40);
      }
      say(msg) {
        this._flip = !this._flip;
        this.setState({ live: msg + (this._flip ? ' ' : '') });
      }
      mask(email) {
        const e = String(email || '');
        const at = e.indexOf('@');
        if (at < 1) return e;
        return e.charAt(0) + '•••' + e.slice(at);
      }
      parseDay(str) {
        const a = String(str).split('-').map(Number);
        return Date.UTC(a[0], (a[1] || 1) - 1, a[2] || 1);
      }
      validDay(str) {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(String(str))) return false;
        const d = new Date(this.parseDay(str));
        const pad = (n) => (n < 10 ? '0' : '') + n;
        return str === d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate());
      }
      todayT() {
        const pv = String(this.props.previewDate ?? '').trim();
        if (pv === 'live') { const n = new Date(); return Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()); }
        return this.validDay(pv) ? this.parseDay(pv) : this.parseDay(this.cfg().today);
      }
      followKey() {
        const c = this.cfg();
        const T = this.todayT();
        const finT = Math.max.apply(null, c.ms.map((m) => this.parseDay(m.date)));
        const direct = finT < T && c.afterMode === 'open';
        return 'm4-follow-' + c.slug + (direct ? '-direct' : '');
      }
      restoreFollow() {
        const demo = this.props.follow ?? 'live';
        const c = this.cfg();
        const base = { email: '', invalid: false, errorText: '', resent: false, expired: false };
        if (demo === 'pending' || demo === 'following') {
          this.setState(Object.assign(base, { follow: demo === 'pending' ? 'confirm' : 'following', hint: this.mask(c.demoEmail || 'maeve.byrne@example.com') }));
          return;
        }
        const key = this.followKey();
        let saved = null;
        try { saved = JSON.parse(window.localStorage.getItem(key) || 'null'); } catch (e) { saved = null; }
        let confirmed = false;
        try { confirmed = /[?&]confirmed=/.test(window.location.search || ''); } catch (e) { confirmed = false; }
        if (confirmed && saved && saved.state === 'pending') {
          saved = { state: 'following', hint: saved.hint };
          try { window.localStorage.setItem(key, JSON.stringify(saved)); } catch (e) {}
        }
        if (saved && saved.state === 'pending') {
          if (Date.now() - (saved.at || 0) > 7 * 86400000) {
            try { window.localStorage.removeItem(key); } catch (e) {}
            this.setState(Object.assign(base, { follow: 'idle', hint: '', expired: true }));
          } else this.setState(Object.assign(base, { follow: 'confirm', hint: saved.hint || '' }));
        } else if (saved && saved.state === 'following') this.setState(Object.assign(base, { follow: 'following', hint: saved.hint || '' }));
        else this.setState(Object.assign(base, { follow: 'idle', hint: '' }));
      }
      saveFollow(data) {
        if ((this.props.follow ?? 'live') !== 'live') return;
        try {
          const k = this.followKey();
          if (data) window.localStorage.setItem(k, JSON.stringify(data));
          else window.localStorage.removeItem(k);
        } catch (e) {}
      }
      noteVisit() {
        if (String(this.props.previewDate ?? '').trim() !== 'live') return;
        const key = 'm4-visit-' + this.cfg().slug;
        const n = new Date();
        const pad = (x) => (x < 10 ? '0' : '') + x;
        const today = n.getFullYear() + '-' + pad(n.getMonth() + 1) + '-' + pad(n.getDate());
        let prev = null;
        try { prev = window.localStorage.getItem(key); } catch (e) { prev = null; }
        if (prev && this.validDay(prev) && prev < today) this.setState({ savedVisit: prev });
        try { window.localStorage.setItem(key, today); } catch (e) {}
      }
      measure(text, size, weight, ls) {
        try {
          if (!this._cv) this._cv = document.createElement('canvas');
          const ctx = this._cv.getContext('2d');
          ctx.font = (weight || 600) + ' ' + size + 'px Geist, ui-sans-serif, system-ui, sans-serif';
          return ctx.measureText(text).width + (ls || 0) * size * Math.max(0, text.length - 1);
        } catch (e) { return String(text).length * ((weight || 600) >= 600 ? 0.56 : 0.5) * size; }
      }
      cfg() {
        const wedMs = (finalDate) => [
          { title: 'We said yes', date: '2026-01-02' },
          { title: 'The Orchard booked', date: '2026-04-18' },
          { title: '{owner}’s menu tasting', date: '2026-08-01' },
          { title: 'Invitations go out', date: '2026-08-08', note: 'Keep an eye on your post.', share: true, shareTip: 'Put this page’s link in them' },
          { title: 'Final dress fitting', date: '2026-08-22' },
          { title: 'Evening music chosen', date: '2026-08-29' },
          { title: 'RSVP deadline', date: '2026-09-05', note: 'Reply using the card in your invitation.', ownerNote: 'Guests reply using the card in their invitation.', forYou: true },
          { title: '{owner}’s venue walk-through', date: '2026-09-19' },
          { title: 'The wedding day', date: finalDate, time: '14:00', end: '23:30' }
        ];
        const wedding = {
          today: '2026-07-16', updated: '2026-07-15', title: 'Mara & Finn', owner: 'Mara & Finn', initial: 'M', demoEmail: 'maeve.byrne@example.com',
          eyebrow: 'A shared wedding timeline', panelLabel: 'The wedding day', unitNoun: 'the wedding day', timeNote: 'Ceremony',
          plan: [['14:00', 'Ceremony'], ['15:30', 'Drinks reception'], ['18:00', 'Dinner'], ['00:30', 'Carriages']], planLabel: 'On the day',
          dayNote: '[A line from the couple: dress code, children, anything guests should know.]',
          after: { word: 'Married', l1: 'at The Orchard', l2: '[Venue town]' }, afterMode: 'closed',
          place: 'The Orchard · [Venue town]', placeName: 'The Orchard', addressLine: '[Venue town] · [Eircode]', address: 'The Orchard, [Venue town]',
          travelNote: '[Parking, taxis or the shuttle: a note from the couple.]',
          giftLead: 'Gifted by', giftName: 'The Orchard', giftUrl: 'https://the-orchard.example',
          ref: 'the-orchard', eventTitle: '{owner}’s wedding', slug: 'mara-and-finn', countTo: 'final',
          itemNoun: ['milestone', 'milestones'], doneVerb: 'done', listHeading: 'Milestones',
          newsPhrase: 'news as {owner} tick things off', ownerNewsPhrase: 'news when you tick something off',
          followers: 14, followerNoun: ['guest', 'guests'], ownerHeading: 'Guest updates', ms: wedMs('2026-10-03'),
          afterNote: '[A thank-you from Mara & Finn, in their own words. The couple writes this, and it’s optional.]', afterNoteSent: '2026-10-10',
          afterReferral: 'Planning your own day?'
        };
        const presets = {
          wedding: wedding,
          longnames: Object.assign({}, wedding, {
            title: 'Aoife Ní Bhriain & Seán Ó Conchobhair', owner: 'Aoife & Seán', initial: 'A', demoEmail: 'aoife.nibhriain@example.com',
            slug: 'aoife-and-sean', ms: wedMs('2026-09-30'),
            afterNote: '[A thank-you from Aoife & Seán, in their own words. The couple writes this, and it’s optional.]'
          }),
          launch: {
            today: '2026-07-16', updated: '2026-07-10', title: 'Hart & Co.', owner: 'Hart & Co.', initial: 'H', demoEmail: 'niamh.walsh@example.com',
            eyebrow: 'A shared opening timeline', panelLabel: 'Opening day', afterLabel: 'Opened', unitNoun: 'opening day', timeNote: 'Doors open',
            plan: null, planLabel: 'On the day',
            dayNote: '[A line from Hart & Co.: an opening offer, or what to expect.]',
            after: { word: 'Open', l1: 'now at', l2: '[Shop address]' }, afterMode: 'open', hours: '[Opening hours]',
            place: '[Shop address]', placeName: 'Hart & Co.', addressLine: '[Shop address] · [Eircode]', address: '[Shop address]',
            travelNote: '[Parking, or the nearest bus stop.]',
            giftLead: 'Shared by', giftName: 'Hart & Co.', giftUrl: 'https://hart-and-co.example',
            ref: 'hart-and-co', eventTitle: '{owner} opening day', slug: 'hart-and-co', countTo: 'final',
            itemNoun: ['milestone', 'milestones'], doneVerb: 'done', listHeading: 'Milestones',
            newsPhrase: 'news as {owner} gets ready', ownerNewsPhrase: 'news as you get ready',
            followers: 38, followerNoun: ['person', 'people'], ownerHeading: 'Updates',
            afterNote: '[A note from Hart & Co. to the people who followed along.]',
            ms: [
              { title: 'Lease signed', date: '2026-06-20' },
              { title: 'Shop fit-out finished', date: '2026-08-14', note: 'The shop stays closed until opening day.' },
              { title: 'Opening day', date: '2026-09-12', time: '10:00', end: '18:00' }
            ]
          },
          school: {
            today: '2026-10-12', updated: '2026-10-09', title: 'Sixth Year · Class of 2027', owner: '[School name]', initial: 'S', demoEmail: 'parent@example.com',
            eyebrow: '[School name] · school year 2026–27', yearLabel: 'The school year', panelLabel: 'The school year', unitNoun: 'the Leaving Cert',
            plan: null, planLabel: 'On the day', dayNote: '',
            after: { word: 'Exams', l1: 'began on', l2: '' }, afterMode: 'renew',
            renewTitle: 'Sixth Year · Class of 2028', renewUrl: 'https://signalstudio.ie/t/sixth-year-2028',
            place: '[School name]', placeName: '[School name]', addressLine: '[School address] · [Eircode]', address: '[School name]', heroPlace: false,
            travelNote: '',
            giftLead: 'Shared by', giftName: '[School name]', giftUrl: 'https://school.example',
            ref: 'school', eventTitle: 'Sixth Year dates', slug: 'sixth-year-2027', countTo: 'next', calAll: true,
            itemNoun: ['date', 'dates'], doneVerb: 'passed', listHeading: 'Dates',
            newsPhrase: 'news when {owner} changes or adds a date', ownerNewsPhrase: 'news when you change or add a date',
            followers: 112, followerNoun: ['parent', 'parents'], ownerHeading: 'Parent updates',
            ms: [
              { title: 'Back to school', date: '2026-08-27' },
              { title: 'College open day', date: '2026-09-24' },
              { title: 'Parent–teacher meeting', date: '2026-10-08', key: true },
              { title: 'Midterm break', date: '2026-10-26' },
              { title: 'Information evening', date: '2026-11-12' },
              { title: 'Christmas exams', date: '2026-12-07', key: true },
              { title: 'Christmas holidays', date: '2026-12-18' },
              { title: 'Back after Christmas', date: '2027-01-07' },
              { title: 'CAO closing date', date: '2027-02-01', note: 'Apply on cao.ie by 5pm.', ownerNote: 'Students apply on cao.ie by 5pm.', forYou: true },
              { title: 'Mock exams begin', date: '2027-02-09', key: true },
              { title: 'February midterm', date: '2027-02-15' },
              { title: 'Oral exams', date: '2027-03-15', key: true },
              { title: 'Easter holidays', date: '2027-03-26' },
              { title: 'Practical exams', date: '2027-04-29', key: true },
              { title: 'Graduation', date: '2027-05-28', key: true },
              { title: 'Leaving Cert begins', date: '2027-06-09' }
            ]
          }
        };
        return presets[this.props.preset ?? 'wedding'] || wedding;
      }
      renderVals() {
        const s = Object.assign({ vw: 1440, vh: 810, zoomed: false, follow: 'idle', email: '', hint: '', invalid: false, errorText: '', resent: false, expired: false, calOpen: false, calManual: false, calDone: '', acctOpen: false, preview: false, sharePop: '', allOpen: false, live: '', showDone: false, showMore: false, tipOpen: -1, tipOff: -1, savedVisit: '' }, this.state || {});
        const c = this.cfg();
        const theme = this.props.theme ?? 'light';
        const ownerProp = (this.props.viewer ?? 'guest') === 'owner';
        const isOwner = ownerProp && !s.preview;
        const guest = !isOwner;
        const lay = this.props.layout ?? 'auto';
        const scale = Math.min(s.vw / 1440, s.vh / 810);
        const isStage = lay === 'stage' ? true : lay === 'stack' ? false : (s.vw >= 1024 && scale >= 0.85 && !s.zoomed);
        const lastDaysMode = this.props.lastDays ?? 'details-first';

        const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
        const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        const DY = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        const DAY = 86400000;
        const pad = (n) => (n < 10 ? '0' : '') + n;
        const parse = (str) => this.parseDay(str);
        const parts = (t) => { const d = new Date(t); return { y: d.getUTCFullYear(), m: d.getUTCMonth(), d: d.getUTCDate(), w: d.getUTCDay() }; };
        const fLong = (t) => { const p = parts(t); return DAYS[p.w] + ' ' + p.d + ' ' + MONTHS[p.m] + ' ' + p.y; };
        const fShortY = (t) => { const p = parts(t); return DY[p.w] + ' ' + p.d + ' ' + MON[p.m] + ' ' + p.y; };
        const fShort = (t) => { const p = parts(t); return DY[p.w] + ' ' + p.d + ' ' + MON[p.m]; };
        const fDm = (t) => { const p = parts(t); return p.d + ' ' + MON[p.m]; };
        const fDM = (t) => { const p = parts(t); return p.d + ' ' + MONTHS[p.m]; };
        const fDMY = (t) => { const p = parts(t); return p.d + ' ' + MONTHS[p.m] + ' ' + p.y; };
        const ymd = (t) => { const p = parts(t); return String(p.y) + pad(p.m + 1) + pad(p.d); };
        const fTime = (hhmm) => { const a = String(hhmm).split(':').map(Number); let h = a[0] || 0; const mi = a[1] || 0; const ap = h >= 12 ? 'pm' : 'am'; h = h % 12; if (h === 0) h = 12; return h + (mi ? ':' + pad(mi) : '') + ap; };
        const hms = (hhmm) => { const a = String(hhmm).split(':').map(Number); return pad(a[0] || 0) + pad(a[1] || 0) + '00'; };
        const listJoin = (a) => (a.length <= 1 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]);
        const lowerFirst = (t) => (/^[A-Z]{2,}/.test(t) ? t : t.charAt(0).toLowerCase() + t.slice(1));
        const dot = (x) => String(x).replace(/[.\s]+$/, '') + '.';
        const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);

        const T = this.todayT();
        const ty = parts(T).y;
        const yr = (t) => (parts(t).y !== ty ? ' ’' + String(parts(t).y).slice(2) : '');
        const daysTo = (t) => Math.round((t - T) / DAY);

        const ownerFull = c.owner;
        const ownerBare = String(c.owner).replace(/\.$/, '');
        const fill = (x) => (x == null ? x : String(x).replace(/\{owner\}/g, ownerFull));
        const ms = c.ms.map((m) => Object.assign({}, m, { title: fill(m.title), note: fill(m.note), ownerNote: fill(m.ownerNote), t: parse(m.date) })).sort((a, b) => a.t - b.t);
        ms.forEach((m, i) => { m.i = i; m.done = m.t < T; });
        const N = ms.length;
        const last = N - 1;
        const fin = ms[last];
        const doneCount = ms.filter((m) => m.done).length;
        const nextIdx = ms.findIndex((m) => !m.done);
        let lastDone = -1;
        ms.forEach((m, i) => { if (m.done) lastDone = i; });
        const after = fin.t < T;
        const onDay = fin.t === T;
        const dayBefore = daysTo(fin.t) === 1;
        const lastDays = onDay || dayBefore;
        const many = N > 10;
        const yearMode = c.countTo === 'next';
        const afterMode = c.afterMode || 'closed';
        const openAfter = after && afterMode === 'open';
        const direct = openAfter;
        const calAll = !!c.calAll;
        const one = c.itemNoun[0];
        const manyN = c.itemNoun[1];
        const nounN = (n) => (n === 1 ? one : manyN);
        const completeLine = calAll ? (N === 1 ? 'The ' + one + ' has passed.' : 'All ' + N + ' ' + manyN + ' have passed.') : (N === 1 ? 'The ' + one + ' is complete.' : 'All ' + N + ' ' + manyN + ' are complete.');
        const eventTitle = fill(c.eventTitle);
        const timePhrase = (m) => (m.time ? ((m.timeNote || c.timeNote) ? (m.timeNote || c.timeNote) + ' at ' + fTime(m.time) : 'From ' + fTime(m.time)) : '');

        // Countdown
        const countNext = yearMode && !after && nextIdx > -1 && nextIdx < last;
        const target = countNext ? ms[nextIdx] : fin;
        let big; let u1; let u2; let isWord = false;
        if (after) { isWord = true; big = c.after.word; u1 = c.after.l1; u2 = c.after.l2 || fDMY(fin.t); }
        else {
          const n = daysTo(target.t);
          const noun = countNext ? target.title : c.unitNoun;
          if (n === 0) { isWord = true; big = 'Today'; u1 = 'is'; u2 = noun; }
          else { big = String(n); u1 = n === 1 ? 'day until' : 'days until'; u2 = noun; }
        }
        const countSr = [big, u1, u2].filter(Boolean).join(' ') + '.' + (onDay && fin.time ? ' ' + timePhrase(fin) + '.' : '');

        // Names: measured, never clipped
        const w64 = this.measure(c.title, 64, 600, -0.04);
        let h1 = Math.floor(64 * Math.min(1, (860 * 0.97) / Math.max(1, w64)));
        const nameWrap = h1 < 40;
        if (nameWrap) h1 = 40;
        const heroTop = nameWrap ? 80 : 104;

        // Panel
        const weekday = DAYS[parts(fin.t).w];
        const labelBase = after && c.afterLabel ? c.afterLabel : (yearMode ? (c.yearLabel || c.panelLabel) : c.panelLabel);
        const panelLabelText = yearMode ? labelBase : labelBase + ' · ' + weekday;
        const fp = parts(ms[0].t);
        const lp = parts(fin.t);
        const panelDate = yearMode ? MON[fp.m] + ' ' + fp.y + ' – ' + MON[lp.m] + ' ' + lp.y : fDMY(fin.t);
        const panelTime = !after && !yearMode ? timePhrase(fin) : '';
        const panelExtra = openAfter ? (c.hours || '') : '';
        const hasPanelPlace = !after || openAfter;
        const placeStyle = 'margin: ' + (panelTime ? '0' : '8px') + ' 0 0; font-size: 15px; line-height: 22px; color: var(--ink-2)';
        const showProgress = !after && !lastDays;
        const pct = N ? Math.round((doneCount / N) * 100) : 0;
        const progressText = doneCount + ' of ' + N + ' ' + nounN(N) + ' ' + c.doneVerb;
        const showCal = !after && !onDay;
        const showDirSolid = onDay || openAfter;
        const showDirOutline = dayBefore && !after;

        // Links
        const enc = encodeURIComponent;
        const shareUrl = 'https://signalstudio.ie/t/' + c.slug;
        const mapsHref = 'https://www.google.com/maps/search/?api=1&query=' + enc(c.address);
        const sep = c.giftUrl.indexOf('?') === -1 ? '?' : '&';
        const utm = (content) => c.giftUrl + sep + 'utm_source=signal&utm_medium=timeline&utm_campaign=' + c.slug + '&utm_content=' + content;
        const signalBase = 'https://signalstudio.ie/timeline?ref=' + c.ref + '&t=' + c.slug;
        const detailText = (c.giftLead === 'Gifted by' ? 'At ' + c.address + '. ' : '') + 'Dates and updates: ' + shareUrl;

        // Platform
        let ua = '';
        let touchMac = false;
        try { ua = navigator.userAgent || ''; touchMac = /Macintosh/.test(ua) && (navigator.maxTouchPoints || 0) > 1; } catch (e) { ua = ''; }
        const isIOS = /iPhone|iPad|iPod/.test(ua) || touchMac;
        const isAppleUA = isIOS || /Macintosh/.test(ua);
        const isMobile = isIOS || /Android|Mobile/.test(ua);
        const inApp = /FBAN|FBAV|Instagram|Line\/|LinkedInApp|Snapchat|MicroMessenger|GSA\//.test(ua);

        // Calendar
        const future = ms.filter((m) => !m.done);
        const futureCount = future.length;
        const feed = 'webcal://signalstudio.ie/t/' + c.slug + '.ics';
        const timed = !!fin.time && !calAll;
        const endHHMM = fin.end || (fin.time ? pad(Math.min(23, Number(String(fin.time).split(':')[0]) + 2)) + ':' + (String(fin.time).split(':')[1] || '00') : '');
        const endDayT = fin.time && endHHMM < fin.time ? fin.t + DAY : fin.t;
        const startStamp = timed ? ymd(fin.t) + 'T' + hms(fin.time) : '';
        const endStamp = timed ? ymd(endDayT) + 'T' + hms(endHHMM) : '';
        const gcalHref = calAll
          ? 'https://calendar.google.com/calendar/render?cid=' + enc(feed)
          : 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + enc(eventTitle) + '&dates=' + (timed ? startStamp + '/' + endStamp + '&ctz=' + enc('Europe/Dublin') : ymd(fin.t) + '/' + ymd(fin.t + DAY)) + '&location=' + enc(c.address) + '&details=' + enc(detailText);
        const icsKey = calAll ? '' : c.slug + ymd(fin.t) + (fin.time || '') + endHHMM;
        if (this._icsKey !== icsKey) {
          if (this._icsHref) { try { URL.revokeObjectURL(this._icsHref); } catch (e) {} }
          this._icsHref = '';
          if (!calAll) {
            try {
              const esc = (x) => String(x).replace(/([,;\\])/g, '\\$1');
              let te = null;
              try { te = new TextEncoder(); } catch (e) { te = null; }
              const fold = (line) => {
                const out = []; let cur = ''; let bytes = 0;
                for (const ch of line) {
                  const b = te ? te.encode(ch).length : 1;
                  if (bytes + b > 75) { out.push(cur); cur = ' ' + ch; bytes = 1 + b; } else { cur += ch; bytes += b; }
                }
                out.push(cur);
                return out.join('\r\n');
              };
              const tzBlock = ['BEGIN:VTIMEZONE', 'TZID:Europe/Dublin', 'BEGIN:STANDARD', 'DTSTART:19701025T020000', 'RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU', 'TZOFFSETFROM:+0100', 'TZOFFSETTO:+0000', 'TZNAME:GMT', 'END:STANDARD', 'BEGIN:DAYLIGHT', 'DTSTART:19700329T010000', 'RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU', 'TZOFFSETFROM:+0000', 'TZOFFSETTO:+0100', 'TZNAME:IST', 'END:DAYLIGHT', 'END:VTIMEZONE'];
              const when = timed
                ? ['DTSTART;TZID=Europe/Dublin:' + startStamp, 'DTEND;TZID=Europe/Dublin:' + endStamp]
                : ['DTSTART;VALUE=DATE:' + ymd(fin.t), 'DTEND;VALUE=DATE:' + ymd(fin.t + DAY)];
              const ev = ['BEGIN:VEVENT', 'UID:' + c.slug + '-' + ymd(fin.t) + '@signalstudio.ie', 'DTSTAMP:' + ymd(T) + 'T090000Z'].concat(when, ['SUMMARY:' + esc(eventTitle), 'LOCATION:' + esc(c.address), 'DESCRIPTION:' + esc(detailText), 'URL:' + shareUrl, 'END:VEVENT']);
              const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Signal Studio//Timeline//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH'].concat(timed ? tzBlock : [], ev, ['END:VCALENDAR']);
              this._icsText = lines.map(fold).join('\r\n') + '\r\n';
              this._icsHref = URL.createObjectURL(new Blob([this._icsText], { type: 'text/calendar;charset=utf-8' }));
            } catch (e) { this._icsHref = ''; }
          }
          this._icsKey = icsKey;
        }
        const copyText = calAll ? future.map((m) => fShortY(m.t) + ': ' + m.title).join('; ') : fLong(fin.t) + (fin.time ? ', ' + fTime(fin.time) : '') + ', ' + c.address;
        const addLabel = calAll ? (futureCount === N ? 'Add all ' + N + ' dates' : futureCount === 1 ? 'Add the last date' : 'Add the ' + futureCount + ' dates to come') : 'Add to my calendar';

        const closeCal = (refocus) => { this.setState({ calOpen: false, calManual: false }); if (refocus) this.focusId('m4-cal'); };
        const calFlash = (kind, msg) => {
          this.setState({ calOpen: false, calManual: false, calDone: kind });
          this.say(msg);
          this.focusId('m4-cal');
          this.later('cal', 4000, () => this.setState({ calDone: '' }));
        };
        const calGoogle = () => calFlash('google', calAll ? 'Google Calendar opened in a new tab. Confirm the subscription there.' : 'Google Calendar opened in a new tab. Press Save there to add it.');
        const calIcs = () => calFlash('ics', isMobile ? 'Opening your calendar. If nothing happens, try Google Calendar or copy the date.' : 'The calendar file is downloading. Open it to add the date.');
        const calSub = () => calFlash('sub', 'Opening your calendar app to subscribe to the dates.');
        const calCopy = () => {
          const ok = () => calFlash('copied', calAll ? 'Dates copied.' : 'Date and place copied.');
          const fail = () => { this.setState({ calManual: true }); this.say('Couldn’t copy automatically. The text is selected for you to copy.'); this.focusId('m4-cal-text'); };
          try { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(copyText).then(ok, fail); else fail(); } catch (e) { fail(); }
        };
        const gItem = { id: 'm4-cal-g', isLink: true, isButton: false, href: gcalHref, target: '_blank', download: undefined, label: 'Google Calendar', sub: calAll ? 'Subscribes, so changes reach you' : 'Opens a new tab. Press Save there', onPick: calGoogle };
        let aItem = null;
        if (calAll) aItem = { id: 'm4-cal-a', isLink: true, isButton: false, href: feed, target: undefined, download: undefined, label: 'Apple or Outlook', sub: 'Subscribes, so changes reach you', onPick: calSub };
        else if (this._icsHref) aItem = { id: 'm4-cal-a', isLink: true, isButton: false, href: this._icsHref, target: undefined, download: c.slug + '.ics', label: 'Apple or Outlook', sub: isMobile ? 'Opens in your calendar app' : 'Downloads a calendar file to open', onPick: calIcs };
        const cItem = { id: 'm4-cal-c', isLink: false, isButton: true, href: undefined, target: undefined, download: undefined, label: calAll ? 'Copy the dates' : 'Copy the date and place', sub: 'To paste anywhere', onPick: calCopy };
        const calItems = (isAppleUA ? [aItem, gItem, cItem] : [gItem, aItem, cItem]).filter(Boolean);
        const calIds = calItems.map((x) => x.id);
        const openCal = (first) => { this.setState({ calOpen: true, calManual: false }); this.focusId(first || calIds[0]); };
        const calNote = calAll
          ? 'Subscribes to ' + (futureCount === N ? 'all ' + N + ' dates' : 'the ' + futureCount + ' dates to come') + ', so changes from ' + ownerBare + ' reach your calendar.'
          : 'Adds ' + eventTitle + ', ' + fLong(fin.t) + (timed ? ', from ' + fTime(fin.time) + ' (Irish time).' : ', as an all-day event.');

        // Menus
        const menuKeys = (open, ids, openFn, close, triggerId) => (e) => {
          const active = document.activeElement;
          if (!open) {
            if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); openFn(e.key === 'ArrowUp' ? ids[ids.length - 1] : ids[0]); }
            return;
          }
          if (e.key === 'Escape') { e.preventDefault(); close(true); return; }
          if (e.key === 'Tab') { const t = document.getElementById(triggerId); if (t) t.focus(); close(false); return; }
          if (e.key === ' ' && active && active.tagName === 'A' && ids.indexOf(active.id) > -1) { e.preventDefault(); active.click(); return; }
          if (['ArrowDown', 'ArrowUp', 'Home', 'End'].indexOf(e.key) === -1) return;
          e.preventDefault();
          const cur = ids.indexOf(active ? active.id : '');
          const k = ids.length;
          const nx = e.key === 'Home' ? 0 : e.key === 'End' ? k - 1 : e.key === 'ArrowDown' ? (cur + 1) % k : (cur <= 0 ? k - 1 : cur - 1);
          const el = document.getElementById(ids[nx]);
          if (el) el.focus();
        };
        const blurFrom = (wrapId, close) => (e) => {
          const to = e.relatedTarget;
          const wrap = document.getElementById(wrapId);
          if (to && wrap && !wrap.contains(to)) close(false);
        };
        const closeAcct = (refocus) => { this.setState({ acctOpen: false }); if (refocus) this.focusId('m4-acct'); };
        const openAcct = (first) => { this.setState({ acctOpen: true }); this.focusId(first || 'm4-acct-1'); };
        const rootDown = (e) => {
          const inside = (id) => { const el = document.getElementById(id); return !!(el && el.contains(e.target)); };
          const patch = {};
          if (s.calOpen && !inside('m4-cal-wrap')) { patch.calOpen = false; patch.calManual = false; }
          if (s.acctOpen && !inside('m4-acct-wrap')) patch.acctOpen = false;
          if (s.sharePop && !inside('m4-share-wrap') && !inside('m4-share-pop')) patch.sharePop = '';
          if (s.allOpen && !inside('m4-all-dialog')) { patch.allOpen = false; this.focusId('m4-all'); }
          if (s.tipOpen > -1 && !(e.target && e.target.closest && e.target.closest('.node-btn'))) patch.tipOpen = -1;
          if (Object.keys(patch).length) this.setState(patch);
        };

        // Share
        const shareText = eventTitle + ' · ' + fLong(fin.t);
        const share = () => {
          if (s.sharePop) { this.setState({ sharePop: '' }); return; }
          const ok = () => { this.setState({ sharePop: 'copied' }); this.say('Link copied.'); this.later('share', 5000, () => this.setState({ sharePop: '' })); };
          const manual = () => { this.setState({ sharePop: 'manual' }); this.focusId('m4-share-url'); };
          const copyFlow = () => {
            try { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(shareUrl).then(ok, manual); else manual(); } catch (e) { manual(); }
          };
          if (!isStage && navigator.share) {
            try { navigator.share({ title: eventTitle, text: shareText, url: shareUrl }).catch((err) => { if (!err || err.name !== 'AbortError') copyFlow(); }); return; } catch (e) {}
          }
          copyFlow();
        };

        // Email rules: news as things are ticked off, a week before anything For you, a month / a week / a day before the final milestone
        const reminders = [];
        ms.forEach((m) => { if (m.forYou && !m.done) reminders.push({ t: m.t - 7 * DAY, what: m.title + ' reminder' }); });
        [[30, 'One month to go'], [7, 'One week to go'], [1, 'One day to go']].forEach((r) => reminders.push({ t: fin.t - r[0] * DAY, what: r[1], fin: true }));
        const upcomingRem = reminders.filter((r) => r.t >= T).sort((a, b) => a.t - b.t);
        const nextRem = upcomingRem[0];
        const fyLeft = ms.filter((m) => m.forYou && m.t - 7 * DAY >= T);
        const finLeft = reminders.some((r) => r.fin && r.t >= T);
        const targets = [];
        if (fyLeft.length === 1) targets.push('the ' + lowerFirst(fyLeft[0].title));
        else if (fyLeft.length > 1) targets.push('anything you need to do');
        if (finLeft) targets.push(c.unitNoun);
        const news = fill(c.newsPhrase || 'news as {owner} tick things off');
        const remPart = targets.length ? 'reminders before ' + listJoin(targets) : '';
        const pitchFull = 'Get ' + (remPart ? remPart + ', and ' : '') + 'news as it happens.';
        const pitchMid = 'Get ' + (finLeft ? 'reminders before ' + c.unitNoun + ', and ' : '') + 'news as it happens.';
        const pitchShort = 'Get news and reminders by email.';
        const fits2 = (txt) => this.measure(txt, 15, 400, 0) <= 380 * 2 * 0.92;
        const pitchNormal = isStage ? ([pitchFull, pitchMid, pitchShort].find(fits2) || pitchShort) : pitchFull;
        const followPitch = direct ? 'The timeline has ended. Want to hear from ' + ownerFull + ' directly?' : (s.expired ? 'Didn’t get our email? Try again. ' : '') + pitchNormal;
        const followingLine = direct ? 'You’ll hear from ' + ownerFull + ' about offers and events.' : 'You’ll get ' + [news, remPart].filter(Boolean).join(', and ') + '.';
        const nextEmailGuest = nextRem && !direct ? 'Next email: ' + (nextRem.t === T ? 'today' : fShort(nextRem.t) + yr(nextRem.t)) + ' · ' + nextRem.what : '';

        const submit = () => {
          const em = String(s.email || '').trim();
          if (!em || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) {
            const msg = em ? 'Check for a typo. It should look like name@example.com.' : 'Enter your email address to get updates.';
            this.setState({ invalid: true, errorText: msg });
            const el = document.getElementById('m4-email');
            if (el && document.activeElement === el) this.say(msg);
            else this.focusId('m4-email');
            return;
          }
          const hint = this.mask(em);
          this.setState({ follow: 'confirm', invalid: false, email: '', hint: hint, resent: false, expired: false });
          this.saveFollow({ state: 'pending', hint: hint, at: Date.now() });
          this.focusId('m4-confirm');
        };
        const goFollow = () => { if (s.follow === 'idle') this.focusId('m4-email'); else this.focusId('m4-follow-h'); };

        // Stage timeline nodes
        let xs;
        if (N >= 2) xs = ms.map((m, i) => 78 + (i * 1284) / (N - 1));
        else xs = [720];
        const spacing = N > 1 ? xs[1] - xs[0] : 300;
        const lw = many ? 116 : Math.min(156, Math.floor(spacing - 10));
        const baseAlign = (i) => (N >= 2 && i === 0 ? 'left' : N >= 2 && i === last ? 'right' : 'center');
        const extentAt = (i, a) => { const x = xs[i]; return a === 'left' ? [x - 14, x - 14 + lw] : a === 'right' ? [x + 14 - lw, x + 14] : [x - lw / 2, x + lw / 2]; };
        const labelled = {};
        if (!many) ms.forEach((m, i) => { labelled[i] = baseAlign(i); });
        else {
          // Final first (it sits on the edge), then Next, For you, key dates, the first date, then anything that fits.
          // Each label may sit centred on its dot or start or end at it, so more of them fit.
          const acc = [];
          const tryAdd = (i) => {
            if (i < 0 || i > last || labelled[i]) return;
            const options = i === 0 ? ['left'] : i === last ? ['right'] : ['center', 'right', 'left'];
            for (const a of options) {
              const iv = extentAt(i, a);
              if (iv[0] < 64 || iv[1] > 1376) continue;
              if (acc.every((o) => iv[1] + 10 <= o[0] || iv[0] >= o[1] + 10)) { acc.push(iv); labelled[i] = a; return; }
            }
          };
          const order = [last];
          if (nextIdx > -1) order.push(nextIdx);
          ms.filter((m) => m.forYou && !m.done).forEach((m) => order.push(m.i));
          ms.filter((m) => m.key).forEach((m) => order.push(m.i));
          order.push(0);
          order.forEach(tryAdd);
          ms.forEach((m, i) => tryAdd(i));
        }
        const alignOf = (i) => labelled[i] || baseAlign(i);
        const fyWord = isOwner ? 'For guests' : 'For you';
        const statusOf = (m) => (m.done ? (m.forYou ? 'Deadline passed' : (calAll ? 'Passed' : 'Done')) : m.i === nextIdx ? (m.t === T ? 'Today' : 'Next') : 'Upcoming');
        const whenOf = (m) => { const d = daysTo(m.t); return d === 1 ? 'tomorrow' : 'in ' + d + ' days'; };
        const noteOf = (m) => (isOwner ? (m.ownerNote || m.note) : m.note);
        const srOf = (m) => dot(statusOf(m) + (m.forYou && !m.done ? ', ' + fyWord.toLowerCase() : '') + (!m.done && daysTo(m.t) > 0 && (m.i === nextIdx || m.forYou) ? ', ' + whenOf(m) : '') + ': ' + m.title + ', ' + fLong(m.t) + (m.i === last && !m.done && m.time ? ', ' + timePhrase(m).toLowerCase() : '') + (m.i === last && N > 1 ? ' (the last ' + one + ')' : '') + (noteOf(m) && !m.done ? '. ' + noteOf(m) : ''));
        const finalLook = (() => {
          const base = 'display: flex; align-items: center; justify-content: center; width: 28px; height: 28px; border-radius: 50%; ';
          if (after) return base + 'border: 1.5px solid var(--ink); background: var(--ink); color: var(--bg)';
          if (nextIdx === last) return base + 'border: 1.5px solid var(--accent); background: var(--bg); color: var(--accent)';
          return base + 'border: 1.5px solid var(--ink); background: var(--bg); color: var(--ink)';
        })();
        const finalClass = !after && nextIdx === last ? 'dot pulse' : 'dot';
        const todoLook = (m) => (m.forYou ? 'width: 14px; height: 14px; border-radius: 50%; border: 2px solid var(--ink); background: var(--bg)' : 'width: 12px; height: 12px; border-radius: 50%; border: 1.5px solid var(--edge); background: var(--bg)');
        const nodes = ms.map((m, i) => {
          const a = alignOf(i);
          const off = a === 'left' ? 0 : a === 'right' ? 28 - lw : 14 - lw / 2;
          const isFinal = i === last;
          const isNext = i === nextIdx;
          const passed = m.done && !!m.forYou && !isFinal;
          const fyFlag = !!m.forYou && !m.done && !isNext;
          const strong = isNext || isFinal || (m.forYou && !m.done);
          const flagNamed = !labelled[i] && ((isNext && !after) || fyFlag);
          const flagBase = isNext ? (m.t === T ? 'Today' : 'Next') : fyWord;
          const flagText = flagNamed ? flagBase + ' · ' + m.title + ' · ' + fDm(m.t) : flagBase;
          const fa = flagNamed ? (xs[i] > 1376 - 160 ? 'right' : xs[i] < 64 + 160 ? 'left' : 'center') : a;
          const flagPos = fa === 'left' ? 'left: 0' : fa === 'right' ? 'right: 0' : 'left: 50%; transform: translateX(-50%)';
          const tipInner = 'position: absolute; bottom: 0; ' + (a === 'left' ? 'left: -14px' : a === 'right' ? 'right: -14px' : 'left: 0; transform: translateX(-50%)') + '; padding: 6px 10px; border-radius: 8px; background: var(--btn); color: var(--btn-fg); font-size: 13px; line-height: 18px; white-space: nowrap';
          return {
            liStyle: 'position: absolute; left: ' + (xs[i] - 14) + 'px; top: 0; width: 28px; height: 160px',
            sr: srOf(m), srInLi: !!labelled[i],
            hasFlag: (isNext && !after) || fyFlag,
            flag: flagText,
            flagStyle: 'position: absolute; ' + flagPos + '; top: 6px; font-size: 12px; line-height: 16px; font-weight: 600; letter-spacing: 0.1em; text-transform: uppercase; white-space: nowrap; color: ' + (isNext ? 'var(--accent)' : 'var(--ink)'),
            isDone: !isFinal && m.done && !passed, isPassed: passed, isNextDot: !isFinal && isNext, isTodo: !isFinal && !m.done && !isNext,
            todoStyle: todoLook(m),
            isFinal: isFinal, finalStyle: finalLook, finalClass: finalClass,
            hasTip: !labelled[i], tip: m.title + ' · ' + fDm(m.t) + (passed ? ' · deadline passed' : ''), tipInner: tipInner,
            tipClass: 'tip' + (s.tipOpen === i ? ' open' : '') + (s.tipOff === i ? ' off' : ''),
            toggleTip: () => this.setState({ tipOpen: s.tipOpen === i ? -1 : i, tipOff: -1 }),
            tipKey: (e) => { if (e.key === 'Escape') { e.preventDefault(); this.setState({ tipOpen: -1, tipOff: i }); } },
            tipBlur: () => { if (s.tipOpen === i || s.tipOff === i) this.setState({ tipOpen: -1, tipOff: -1 }); },
            tipLeave: () => { if (s.tipOff === i) this.setState({ tipOff: -1 }); },
            hasLabel: !!labelled[i],
            labelStyle: 'position: absolute; top: 64px; left: ' + off + 'px; width: ' + lw + 'px; text-align: ' + a,
            title: m.title, dateText: fDm(m.t) + (passed ? ' · Deadline passed' : ''),
            titleStyle: 'display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; font-size: 14px; line-height: 18px; font-weight: ' + (strong ? 600 : 400) + '; color: ' + (m.done && !isFinal ? 'var(--ink-2)' : 'var(--ink)')
          };
        });
        const railStyle = 'position: absolute; left: ' + xs[0] + 'px; top: 44px; width: ' + Math.max(0, xs[last] - xs[0]) + 'px; height: 1px; background: var(--edge-soft)';
        let doneEnd = -1;
        if (after) doneEnd = xs[last];
        else if (lastDone >= 0 && nextIdx > lastDone) {
          const a = ms[lastDone]; const b = ms[nextIdx];
          const frac = Math.max(0, Math.min(1, (T - a.t) / (b.t - a.t)));
          doneEnd = Math.min(xs[lastDone] + frac * (xs[nextIdx] - xs[lastDone]), xs[nextIdx] - 16);
        }
        const hasDoneRail = doneEnd > xs[0];
        const doneRailStyle = 'position: absolute; left: ' + xs[0] + 'px; top: 43.5px; width: ' + Math.max(0, doneEnd - xs[0]) + 'px; height: 2px; border-radius: 1px; background: var(--ink-3)';

        // Month line: generated from the dates
        const marks = [];
        ms.forEach((m, i) => {
          const p = parts(m.t);
          const q = i > 0 ? parts(ms[i - 1].t) : null;
          if (!q || q.m !== p.m || q.y !== p.y) marks.push({ i: i, m: p.m, y: p.y });
        });
        const kept = [];
        marks.forEach((k, j) => {
          const prev = kept[kept.length - 1];
          k.text = MON[k.m] + (j > 0 && marks[j - 1].y !== k.y ? ' ’' + String(k.y).slice(2) : '');
          k.w = Math.round(k.text.length * 7.6 + 6);
          k.left = Math.max(64, Math.min(1376 - k.w, xs[k.i] - k.w / 2));
          if (!prev || k.left >= prev.left + prev.w + 8) kept.push(k);
        });
        const railLines = []; const railBreaks = [];
        const seg = (x1, x2) => { if (x2 - x1 >= 8) railLines.push({ style: 'position: absolute; left: ' + x1 + 'px; top: 141px; width: ' + (x2 - x1) + 'px; height: 1px; background: var(--line)' }); };
        kept.forEach((k, j) => {
          const nk = kept[j + 1];
          const x1 = k.left + k.w + 10;
          if (!nk) { if (k.i < last) seg(x1, xs[last]); return; }
          const x2 = nk.left - 10;
          const gap = (nk.y * 12 + nk.m) - (k.y * 12 + k.m);
          if (gap > 1 && x2 - x1 > 40) {
            const mid = (x1 + x2) / 2;
            seg(x1, mid - 9); seg(mid + 9, x2);
            railBreaks.push({ style: 'position: absolute; left: ' + (mid - 5) + 'px; top: 136px; width: 10px; height: 10px; display: block; color: var(--ink-3)' });
          } else seg(x1, x2);
        });
        const monthMarks = kept.map((k) => ({ text: k.text, style: 'position: absolute; left: ' + k.left + 'px; top: 132px; width: ' + k.w + 'px; text-align: center; font-size: 13px; line-height: 18px; white-space: nowrap; color: var(--ink-3)' }));

        // Meta: what changed since the last visit, or a real "Updated" date
        const lvStr = String(this.props.lastVisit ?? '').trim() || s.savedVisit || '';
        const lv = this.validDay(lvStr) ? parse(lvStr) : null;
        const newSince = lv != null && lv < T ? ms.filter((m) => m.done && m.t >= lv) : [];
        const newText = newSince.length ? 'New since your last visit: ' + (newSince.length > 2 ? newSince.slice(0, 2).map((m) => m.title).join(', ') + ' and ' + (newSince.length - 2) + ' more' : listJoin(newSince.map((m) => m.title))) : '';
        const updT = c.updated && this.validDay(c.updated) ? parse(c.updated) : null;
        const updatedText = updT != null && updT <= T && T - updT <= 60 * DAY ? 'Updated ' + fDM(updT) : '';
        const metaText = newText || updatedText;
        const metaStyle = (align) => 'margin: 0; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 13px; line-height: 18px; text-align: ' + align + '; color: ' + (newText ? 'var(--ink)' : 'var(--ink-3)');

        // Coming up (stage): no repeat of the hero's own target
        let pool = ms.filter((m) => !m.done && m.i !== last);
        if (countNext) pool = pool.filter((m) => m.i !== target.i);
        const pick = pool.slice(0, 3);
        const fy = pool.find((m) => m.forYou);
        if (fy && pick.length === 3 && pick.indexOf(fy) === -1) pick[2] = fy;
        const rows = (after || lastDays) ? [] : pick.map((m) => {
          const d = daysTo(m.t);
          const isNext = m.i === nextIdx;
          const strong = isNext || !!m.forYou;
          const nt = noteOf(m);
          return {
            sr: dot((isNext ? (d === 0 ? 'Today' : 'Next') : 'Coming up') + (m.forYou ? ', ' + fyWord.toLowerCase() : '') + (d > 0 ? ', ' + whenOf(m) : '') + ': ' + m.title + ', ' + fLong(m.t) + (nt ? '. ' + nt : '')),
            num: d === 0 ? 'Today' : String(d), unit: d === 0 ? '' : d === 1 ? 'day' : 'days',
            title: m.title,
            titleStyle: 'min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 15px; line-height: 20px; font-weight: ' + (strong ? 600 : 400) + '; color: var(--ink)',
            isNext: isNext && d !== 0, hasFy: !!m.forYou, fyTag: fyWord,
            hasNote: !!nt, note: nt || '',
            noteStyle: 'display: block; margin-top: 2px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 13px; line-height: 18px; color: ' + (m.forYou ? 'var(--ink)' : 'var(--ink-2)'),
            date: fShort(m.t) + yr(m.t)
          };
        });
        const leftNote = isStage && after;
        const leftPlan = isStage && !after && lastDays;
        const leftRows = isStage && !after && !lastDays && rows.length > 0;
        const leftDoneLine = isStage && !after && !lastDays && rows.length === 0;
        const kBefore = N - 1;
        const doneLine = calAll
          ? (kBefore === 1 ? 'The date before ' + c.unitNoun + ' has passed.' : 'All ' + kBefore + ' dates before ' + c.unitNoun + ' have passed.')
          : (kBefore === 1 ? 'The milestone before ' + c.unitNoun + ' is done.' : 'All ' + kBefore + ' milestones before ' + c.unitNoun + ' are done.');

        // The plan for the last two days
        const planSrc = c.plan && c.plan.length ? c.plan : (fin.time ? [[fin.time, c.timeNote || c.panelLabel]] : []);
        const planItems = planSrc.slice(0, 4).map((p) => ({ time: fTime(p[0]), what: fill(p[1]), sr: fTime(p[0]) + ': ' + fill(p[1]) + '.' }));
        const planGridStyle = 'display: grid; grid-template-columns: repeat(' + Math.max(3, planItems.length) + ', minmax(0, 1fr)); column-gap: 24px; margin: 12px 0 0; padding: 16px 0 0; border-top: 1px solid var(--line); list-style: none';
        const dayNoteStyle = planItems.length ? 'margin: 20px 0 0; padding-top: 14px; border-top: 1px solid var(--line); font-size: 15px; line-height: 22px; color: var(--ink-2)' : 'margin: 12px 0 0; padding-top: 16px; border-top: 1px solid var(--line); font-size: 15px; line-height: 22px; color: var(--ink-2)';

        // After
        const noteHeading = c.afterNote ? 'From ' + ownerFull : 'Thank you for following';
        const noteText = c.afterNote ? fill(c.afterNote) : completeLine;
        const noteSentT = c.afterNoteSent && this.validDay(c.afterNoteSent) ? parse(c.afterNoteSent) : null;
        const noteSent = !!c.afterNote && noteSentT != null && noteSentT <= T;
        const following = s.follow === 'following';
        const closedSub = (noteSent ? ownerFull + '’s note was emailed to you on ' + fShort(noteSentT) + '. ' : '') + 'No more emails will be sent.';

        // All dates dialog
        const rowsPerCol = Math.ceil(N / 2);
        const allListStyle = 'flex: 1 1 auto; min-height: 0; overflow-y: auto; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); grid-template-rows: repeat(' + rowsPerCol + ', 52px); grid-auto-flow: column; column-gap: 48px; margin: 0; padding: 12px 32px 24px; list-style: none';
        const allRows = ms.map((m) => {
          const st = m.done ? (m.forYou ? 'Deadline passed' : 'Passed') : m.i === nextIdx ? (m.t === T ? 'Today' : 'Next') : m.forYou ? fyWord : m.key ? 'Key date' : '';
          return {
            sr: (st ? st + ': ' : '') + m.title + ', ' + fLong(m.t) + '.',
            date: fShortY(m.t), title: m.title,
            titleStyle: 'font-size: 15px; line-height: 20px; font-weight: ' + (m.i === nextIdx || m.i === last || (m.forYou && !m.done) || (m.key && !m.done) ? 600 : 400) + '; color: ' + (m.done ? 'var(--ink-2)' : 'var(--ink)'),
            status: st,
            statusStyle: 'font-size: 12px; line-height: 16px; font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase; color: ' + (m.done ? 'var(--ink-3)' : m.i === nextIdx ? 'var(--accent)' : 'var(--ink)')
          };
        });
        const closeAll = () => { this.setState({ allOpen: false }); this.focusId('m4-all'); };

        // Phone: For you block
        const fyList = ms.filter((m) => m.forYou && !m.done);
        const showForYouBlock = !isStage && !after && !lastDays && fyList.length > 0;
        const fyRows = fyList.map((m) => {
          const d = daysTo(m.t);
          const remT = m.t - 7 * DAY;
          let remindText = '';
          let remindLink = '';
          if (remT >= T) {
            if (isOwner) remindText = cap(c.followerNoun[1]) + ' who follow get a reminder on ' + fShort(remT) + yr(remT) + '.';
            else if (s.follow === 'following') remindText = 'We’ll email you a reminder on ' + fShort(remT) + yr(remT) + '.';
            else if (s.follow === 'confirm') remindText = 'Confirm your email to get a reminder on ' + fShort(remT) + yr(remT) + '.';
            else remindLink = 'Get a reminder a week before';
          }
          const nt = noteOf(m);
          return {
            sr: dot(fyWord + (d > 0 ? ', ' + whenOf(m) : ', today') + ': ' + m.title + ', ' + fLong(m.t) + (nt ? '. ' + nt : '')),
            num: d === 0 ? 'Today' : String(d), unit: d === 0 ? '' : d === 1 ? 'day' : 'days',
            title: m.title, date: fLong(m.t), hasNote: !!nt, note: nt || '',
            hasRemindText: !!remindText, remindText: remindText, hasRemindLink: !!remindLink, remindLink: remindLink, goFollow: goFollow
          };
        });

        // Phone: vertical list, done steps folded, long lists trimmed
        const keepPassed = !lastDays && !after;
        const collapsible = ms.filter((m) => m.done && !(keepPassed && m.forYou));
        const canGroup = collapsible.length >= 2;
        const groupDone = canGroup && !s.showDone;
        const upcomingList = ms.filter((m) => !m.done);
        const visibleUp = {};
        if (many && !s.showMore) {
          upcomingList.slice(0, 5).forEach((m) => { visibleUp[m.i] = true; });
          upcomingList.forEach((m) => { if (m.forYou || m.i === last) visibleUp[m.i] = true; });
        } else upcomingList.forEach((m) => { visibleUp[m.i] = true; });
        const vr = [];
        if (canGroup) vr.push({ kind: 'done', count: collapsible.length });
        ms.forEach((m) => {
          if (m.done) { if (groupDone && collapsible.indexOf(m) > -1) return; vr.push({ kind: 'row', m: m }); return; }
          if (visibleUp[m.i]) { vr.push({ kind: 'row', m: m }); return; }
          const lastV = vr[vr.length - 1];
          if (lastV && lastV.kind === 'more') lastV.count += 1; else vr.push({ kind: 'more', count: 1 });
        });
        const rowDone = vr.map((r) => r.kind === 'done' || (r.kind === 'row' && r.m.done));
        const lineBase = (done) => 'position: absolute; left: ' + (done ? 13 : 13.5) + 'px; width: ' + (done ? 2 : 1) + 'px; background: ' + (done ? 'var(--ink-3)' : 'var(--edge-soft)') + '; ';
        const vrows = vr.map((r, ri) => {
          const base = {
            lineTop: ri === 0 ? 'display: none' : lineBase(rowDone[ri]) + 'top: 0; height: 22px',
            topClass: rowDone[ri] ? 'vline-done' : 'vline',
            lineBottom: ri === vr.length - 1 ? 'display: none' : lineBase(rowDone[ri + 1]) + 'top: 22px; bottom: 0',
            bottomClass: rowDone[ri + 1] ? 'vline-done' : 'vline',
            isDoneDot: false, isPassed: false, isNextDot: false, isTodo: false, todoStyle: '', isFinal: false, finalClass: 'dot', finalStyle: '',
            isGroup: false, isRow: false, date: '', groupText: '', toggleLabel: '', toggleSr: '', expStr: 'false', toggle: null,
            sr: '', title: '', titleStyle: '', hasTag: false, tag: '', hasFy: false, fyTag: fyWord, hasSub: false, sub: '', subStyle: ''
          };
          if (r.kind === 'done') {
            return Object.assign(base, {
              isGroup: true, isDoneDot: true,
              groupText: after ? completeLine : r.count + ' ' + nounN(r.count) + ' ' + c.doneVerb,
              toggleLabel: s.showDone ? 'Hide' : 'Show', toggleSr: s.showDone ? ' the ' + nounN(r.count) + ' already ' + c.doneVerb : ' the ' + r.count + ' ' + nounN(r.count) + ' already ' + c.doneVerb,
              expStr: String(!!s.showDone), toggle: () => this.setState({ showDone: !s.showDone })
            });
          }
          if (r.kind === 'more') {
            return Object.assign(base, {
              isGroup: true, isTodo: true, todoStyle: 'width: 12px; height: 12px; border-radius: 50%; border: 1.5px dashed var(--edge); background: var(--bg)',
              groupText: '', toggleLabel: 'Show ' + r.count + ' more ' + nounN(r.count), toggleSr: '', expStr: 'false', toggle: () => this.setState({ showMore: true })
            });
          }
          const m = r.m;
          const i = m.i;
          const isFinal = i === last;
          const isNext = i === nextIdx;
          const d = daysTo(m.t);
          const passed = m.done && !!m.forYou && !isFinal;
          const when = !m.done && (isNext || m.forYou) && d > 0 ? (d === 1 ? 'Tomorrow' : 'In ' + d + ' days') : '';
          const nt = !m.done && !(m.forYou && showForYouBlock) ? noteOf(m) : '';
          const sub = passed ? 'Deadline passed' : [when, nt].filter(Boolean).join(' · ');
          return Object.assign(base, {
            isRow: true, date: fDm(m.t) + (parts(m.t).y !== ty && !m.done ? '' : ''),
            sr: srOf(m), title: m.title,
            titleStyle: 'font-size: 16px; line-height: 22px; font-weight: ' + (isNext || isFinal || (m.forYou && !m.done) ? 600 : 400) + '; color: ' + (m.done && !isFinal ? 'var(--ink-2)' : 'var(--ink)'),
            hasTag: isNext, tag: m.t === T ? 'Today' : 'Next', hasFy: !m.done && !!m.forYou, fyTag: fyWord,
            hasSub: !!sub, sub: sub,
            subStyle: 'display: block; margin-top: 2px; font-size: 14px; line-height: 20px; color: ' + (m.forYou && !m.done ? 'var(--ink)' : 'var(--ink-2)'),
            isDoneDot: !isFinal && m.done && !passed, isPassed: passed, isNextDot: !isFinal && isNext, isTodo: !isFinal && !m.done && !isNext,
            todoStyle: todoLook(m), isFinal: isFinal, finalClass: finalClass, finalStyle: finalLook
          });
        });

        // Right column
        const rFollow = guest && ((!after && !lastDays) || openAfter);
        const rGettingStage = isStage && guest && !after && lastDays;
        const closedStageShown = isStage && guest && after && afterMode === 'closed' && (!!c.afterNote || following);
        const rClosedStage = closedStageShown;
        const closedHeading = c.afterNote ? cap(manyN) : 'Email updates';
        const closedLine = c.afterNote ? completeLine : 'You followed along.';
        const stackClosed = !isStage && guest && after && afterMode === 'closed' && following;
        const rOwner = isOwner;
        const rRenew = guest && after && afterMode === 'renew';

        // Owner column
        const fN = c.followers;
        const fn = c.followerNoun;
        const followersText = after ? (fN === 1 ? fn[0] + ' followed along' : fn[1] + ' followed along') : fN === 1 ? fn[0] + ' gets email updates' : fN === 0 ? fn[1] + ' follow so far' : fn[1] + ' get email updates';
        const ownerNews = c.ownerNewsPhrase || 'news when you tick something off';
        const ownerRule = cap(fn[1]) + ' get ' + [ownerNews, remPart].filter(Boolean).join(', and ') + '.';
        const shareM = ms.find((m) => m.share && !m.done && daysTo(m.t) <= 45);
        let ownerLine1;
        let ownerLine2;
        if (after) {
          if (openAfter) {
            ownerLine1 = 'Timeline followers don’t carry over. The page now asks people if they’d like to hear from you directly.';
            ownerLine2 = '';
          } else {
            ownerLine1 = c.afterNote ? (noteSent ? 'Your note was emailed to ' + fN + ' ' + (fN === 1 ? fn[0] : fn[1]) + ' on ' + fShort(noteSentT) + '. No more emails will be sent.' : 'Your note goes to ' + fN + ' ' + (fN === 1 ? fn[0] : fn[1]) + ' once, when you publish it.') : 'Add a thank-you note in Edit. It goes to your ' + fn[1] + ' once.';
            ownerLine2 = c.afterReferral && afterMode === 'closed' ? 'The footer shows “' + c.afterReferral + '” for ' + c.giftName + '. You can turn it off in Edit.' : '';
          }
        } else {
          ownerLine1 = nextRem ? 'Next email: ' + nextRem.what + ', ' + (nextRem.t === T ? 'today' : fShort(nextRem.t) + yr(nextRem.t)) + '.' : 'No more emails are scheduled.';
          ownerLine2 = shareM ? shareM.title + ' ' + fShort(shareM.t) + '. ' + (shareM.shareTip || 'Share the link then') + ': signalstudio.ie/t/' + c.slug : ownerRule;
        }

        // Footer credit
        const hasCredit = !!c.giftName && String(c.giftName).replace(/\.$/, '') !== ownerBare;
        const hasReferral = after && afterMode === 'closed' && !!c.afterReferral && hasCredit;
        const hasFooterUpdated = isStage && !!updatedText && !newText && !(leftRows || leftDoneLine);

        const TOK = theme === 'dark'
          ? '--bg: #0B0B10; --surface: #14141B; --ink: #F2F2F6; --ink-2: #A9A9B4; --ink-3: #8A8A96; --line: #23232C; --edge: #6E6E7A; --edge-soft: #3A3A46; --accent: #8E86FF; --accent-soft: rgba(142,134,255,.22); --accent-wash: #1B1A2D; --chip: #1C1C25; --chip-hover: #262631; --hover: #1F1F29; --btn: #F2F2F6; --btn-fg: #0B0B10; --btn-hover: #D9D9E0; --error: #FF8A78; --track: #2F2F3A; --scrim: rgba(0,0,0,.6); --shadow: 0 16px 40px rgba(0,0,0,.55), 0 2px 6px rgba(0,0,0,.4); '
          : '--bg: #FFFFFF; --surface: #FFFFFF; --ink: #0E0E12; --ink-2: #55555E; --ink-3: #6B6B75; --line: #E6E6EA; --edge: #8F8F98; --edge-soft: #C6C6CE; --accent: #4B3DF2; --accent-soft: #E4E1FD; --accent-wash: #F3F2FF; --chip: #F1F1F4; --chip-hover: #E7E7EC; --hover: #F4F4F7; --btn: #0E0E12; --btn-fg: #FFFFFF; --btn-hover: #2A2A33; --error: #C0341D; --track: #DCDCE2; --scrim: rgba(14,14,18,.32); --shadow: 0 16px 40px rgba(14,14,18,.12), 0 2px 6px rgba(14,14,18,.06); ';
        const FONT = 'font-family: "Geist", ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif; font-variant-numeric: tabular-nums; -webkit-font-smoothing: antialiased; text-rendering: optimizeLegibility; ';
        const fieldBorder = s.invalid ? 'var(--error)' : 'var(--edge)';
        const followName = s.hint || '';
        const trustCore = direct ? 'Emails come from ' + ownerFull + ' via Signal.' : 'Emails come from Signal for ' + ownerBare + '.';

        return {
          themeClass: theme === 'dark' ? 'dark' : 'light',
          rootStyle: TOK + FONT + 'background: var(--bg); color: var(--ink); ' + (isStage ? 'position: relative; width: 100%; height: 100vh; min-height: 400px; overflow: hidden' : 'position: relative; width: 100%; min-height: 100vh'),
          stageStyle: 'position: absolute; left: 50%; top: 50%; width: 1440px; height: 810px; transform: translate(-50%, -50%) scale(' + scale + '); transform-origin: center center',
          isStage: isStage, isStack: !isStage,
          live: s.live, rootDown: rootDown, noop: () => {},
          selectAll: (e) => { try { e.target.select(); e.target.setSelectionRange(0, 9999); } catch (err) {} },
          markHref: signalBase + '&c=header', signalUrl: signalBase + '&c=footer',
          editHref: 'https://signalstudio.ie/app/t/' + c.slug + '/edit',

          share: share, shareUrl: shareUrl,
          copied: s.sharePop === 'copied', notCopied: s.sharePop !== 'copied', shareManual: s.sharePop === 'manual', sharePopOpen: !!s.sharePop, sharePopStr: String(!!s.sharePop),
          shareControls: s.sharePop ? 'm4-share-pop' : undefined,
          shareLabel: s.sharePop === 'copied' ? 'Link copied' : 'Share this timeline',
          shareLabelShort: s.sharePop === 'copied' ? 'Copied' : 'Share',
          shareNote: isOwner ? 'Anyone with the link sees the milestones on this page. Your tasks and notes stay private.' : 'Paste it into a message to share this timeline.',
          shareKey: (e) => { if (e.key === 'Escape' && s.sharePop) { e.preventDefault(); this.setState({ sharePop: '' }); this.focusId('m4-share'); } },

          isOwner: isOwner, previewing: ownerProp && s.preview, initial: c.initial, acctLabel: 'Account menu for ' + ownerBare,
          acctOpen: s.acctOpen, acctOpenStr: String(!!s.acctOpen),
          toggleAcct: () => { if (s.acctOpen) closeAcct(false); else openAcct(); },
          closeAcct: () => closeAcct(true),
          startPreview: () => { this.setState({ acctOpen: false, preview: true }); this.say('Previewing the page as a guest sees it.'); this.focusId('m4-unpreview'); },
          endPreview: () => { this.setState({ preview: false }); this.say('Back to your view.'); this.focusId('m4-acct'); },
          acctKey: menuKeys(s.acctOpen, ['m4-acct-1', 'm4-acct-2'], openAcct, closeAcct, 'm4-acct'),
          acctBlur: blurFrom('m4-acct-wrap', closeAcct),

          eyebrow: fill(c.eyebrow), title: c.title,
          heroStyle: 'position: absolute; left: 64px; top: ' + heroTop + 'px; width: 880px',
          h1Style: nameWrap
            ? 'margin: 10px 0 0; font-size: 40px; line-height: 44px; font-weight: 600; letter-spacing: -0.035em; color: var(--ink)'
            : 'margin: 10px 0 0; min-height: 64px; font-size: ' + h1 + 'px; line-height: 64px; font-weight: 600; letter-spacing: -0.04em; color: var(--ink)',
          h1StackStyle: 'margin: 8px 0 0; font-size: ' + (c.title.length > 22 ? 30 : 40) + 'px; line-height: 1.12; font-weight: 600; letter-spacing: -0.035em; color: var(--ink)',
          big: big, unit1: u1, unit2: u2, countSr: countSr,
          bigStyle: 'display: block; margin-left: ' + (isWord ? -4 : -8) + 'px; height: 152px; font-size: ' + (isWord ? 168 : 200) + 'px; line-height: 152px; font-weight: 600; letter-spacing: -0.06em; white-space: nowrap; color: var(--ink)',
          bigStackStyle: 'display: block; margin-left: ' + (isWord ? -2 : -4) + 'px; font-size: ' + (isWord ? 72 : 112) + 'px; line-height: 0.82; font-weight: 600; letter-spacing: -0.06em; color: var(--ink)',
          heroDate: (countNext ? fLong(target.t) : fLong(fin.t)) + (!after && !countNext && fin.time ? ' · ' + fTime(fin.time) : ''),
          heroPlaceOn: c.heroPlace !== false && !after,

          panelLabelText: panelLabelText, panelDate: panelDate,
          hasPanelTime: !!panelTime, panelTime: panelTime,
          hasPanelPlace: hasPanelPlace, placeStyle: placeStyle, place: c.place, mapsHref: mapsHref,
          hasPanelExtra: !!panelExtra, panelExtra: panelExtra,
          showProgress: showProgress, progressText: progressText, progressLabel: calAll ? 'Dates passed' : 'Milestones done', total: N, doneCount: doneCount,
          barStyle: 'position: absolute; left: 0; top: 0; bottom: 0; width: ' + pct + '%; border-radius: 2px; background: var(--ink)',

          showCal: showCal, showDirSolid: showDirSolid, showDirOutline: showDirOutline,
          calOpen: s.calOpen, calOpenStr: String(!!s.calOpen), calMenuOn: !s.calManual, calManual: s.calManual, copyText: copyText,
          calIdle: !s.calDone, calFlashG: s.calDone === 'google', calFlashD: s.calDone === 'ics' || s.calDone === 'sub', calFlashC: s.calDone === 'copied',
          calLabel: s.calDone === 'google' ? 'Opened in a new tab' : s.calDone === 'ics' ? (isMobile ? 'Opening your calendar…' : 'Check your downloads') : s.calDone === 'sub' ? 'Opening your calendar app…' : s.calDone === 'copied' ? (calAll ? 'Dates copied' : 'Date copied') : addLabel,
          toggleCal: () => { if (s.calOpen) closeCal(false); else openCal(); },
          calKey: s.calManual
            ? (e) => { if (e.key === 'Escape') { e.preventDefault(); closeCal(true); } }
            : menuKeys(s.calOpen, calIds, openCal, closeCal, 'm4-cal'),
          calBlur: blurFrom('m4-cal-wrap', closeCal),
          calMenuLabel: calAll ? addLabel + ' to a calendar' : 'Add ' + eventTitle + ' to a calendar',
          calItems: calItems, calNote: calNote,
          hasInAppNote: inApp, inAppNote: isIOS ? 'Not working? Open this page in Safari.' : 'Not working? Open this page in your browser.',
          actionLabel: calAll ? 'Add the dates to your calendar' : 'Add the date to your calendar',

          listHeading: c.listHeading || 'Milestones',
          nodes: nodes, railStyle: railStyle, hasDoneRail: hasDoneRail, doneRailStyle: doneRailStyle,
          monthMarks: monthMarks, railLines: railLines, railBreaks: railBreaks,

          leftRows: leftRows, leftDoneLine: leftDoneLine, leftPlan: leftPlan, leftNote: leftNote,
          rows: rows, upHeading: countNext ? 'After that' : 'Coming up', doneLine: doneLine,
          hasUpMeta: !!metaText, upMeta: metaText, upMetaStyle: metaStyle('right'),
          hasListMeta: !!metaText, listMeta: metaText, listMetaStyle: metaStyle('right'),
          many: many && !after, allOpen: s.allOpen, allRows: allRows, allListStyle: allListStyle, allListLabel: 'All ' + N + ' dates, in order',
          openAll: () => { this.setState({ allOpen: true }); this.focusId('m4-all-close'); },
          closeAll: closeAll,
          allKey: (e) => {
            if (e.key === 'Escape') { e.preventDefault(); closeAll(); return; }
            if (e.key === 'Tab') {
              e.preventDefault();
              const a = document.getElementById('m4-all-close'); const b = document.getElementById('m4-all-list');
              const nx = document.activeElement === a ? b : a;
              if (nx) nx.focus();
            }
          },

          planHeading: c.planLabel || 'On the day', hasPlan: planItems.length > 0, planItems: planItems, planGridStyle: planGridStyle,
          hasDayNote: !!c.dayNote, dayNote: fill(c.dayNote || ''), dayNoteStyle: dayNoteStyle,
          placeName: c.placeName || c.place, addressLine: c.addressLine || c.address, hasTravelNote: !!c.travelNote, travelNote: fill(c.travelNote || ''),
          planFirst: !isStage && lastDays && !after && lastDaysMode !== 'timeline-first',
          planAfter: !isStage && lastDays && !after && lastDaysMode === 'timeline-first',
          showActionCard: !isStage && !after && !lastDays,

          noteHeading: noteHeading, noteText: noteText, showStackNote: !isStage && after && !!c.afterNote,

          vrows: vrows,
          showForYouBlock: showForYouBlock, fyHeading: fyWord, fyRows: fyRows,

          rFollow: rFollow, rGettingStage: rGettingStage, rClosedStage: rClosedStage, stackClosed: stackClosed, rOwner: rOwner, rRenew: rRenew,
          followHeading: direct ? 'Stay in touch' : 'Follow along',
          fIdle: s.follow === 'idle', fConfirm: s.follow === 'confirm', fFollowing: s.follow === 'following',
          email: s.email, followName: followName, invalid: s.invalid, invalidStr: String(!!s.invalid), errorText: s.errorText,
          trustText: s.invalid ? 'Unsubscribe in one click ·' : trustCore + ' Unsubscribe in one click ·',
          submitLabel: direct ? 'Keep me posted' : 'Email me updates',
          followPitch: followPitch, followingLine: followingLine,
          confirmLead: 'Check your inbox for an email from', sender: ownerFull + ' via Signal', subject: direct ? 'Confirm emails' : 'Confirm updates',
          hasNextEmailGuest: !!nextEmailGuest, nextEmailGuest: nextEmailGuest,
          onEmail: (e) => this.setState({ email: e.target.value, invalid: false }),
          onEmailKey: (e) => { if (e.key === 'Enter') { e.preventDefault(); submit(); } },
          submit: submit,
          resendLabel: s.resent ? 'Sent again' : 'Resend',
          resend: () => { this.setState({ resent: true }); this.say('We sent it again to ' + followName + '.'); this.later('resent', 6000, () => this.setState({ resent: false })); },
          changeEmail: () => { this.saveFollow(null); this.setState({ follow: 'idle', resent: false, hint: '' }); this.focusId('m4-email'); },
          unfollow: () => { this.saveFollow(null); this.setState({ follow: 'idle', email: '', hint: '' }); this.say('Unfollowed. You won’t get any more emails.'); this.focusId('m4-email'); },
          removeEmail: () => { this.saveFollow(null); this.setState({ follow: 'idle', email: '', hint: '' }); this.say('Your email has been removed.'); this.focusId('m4-share'); },
          fieldStyle: 'position: relative; display: flex; align-items: center; height: 48px; margin-top: 6px; border: 1px solid ' + fieldBorder + '; border-radius: 999px; background: var(--bg)',
          fieldStackStyle: 'display: block; width: 100%; height: 48px; margin-top: 6px; padding: 0 18px; border: 1px solid ' + fieldBorder + '; border-radius: 999px; background: var(--bg); font-size: 16px; color: var(--ink)',
          closedHeading: closedHeading, closedLine: closedLine, closedFollowing: following, closedSub: closedSub,
          ownerHeading: c.ownerHeading || 'Guest updates', followers: String(fN), followersText: followersText,
          ownerLine1: ownerLine1, hasOwnerLine2: !!ownerLine2, ownerLine2: ownerLine2 || '',
          renewTitle: c.renewTitle || '', renewHref: c.renewUrl || shareUrl, renewNote: 'Shared by ' + ownerBare + ' when it’s ready. Follow it to get next year’s dates.',

          hasCredit: hasCredit, hasCreditLine: hasCredit || hasReferral, giftLead: c.giftLead, giftName: c.giftName, giftHref: utm('footer'),
          hasReferral: hasReferral, referralText: c.afterReferral || '', referralSr: 'See ' + c.giftName, referralHref: utm('after_referral'),
          hasFooterUpdated: hasFooterUpdated, updatedText: updatedText
        };
      }
    }
        return Component;
      }
      function m4Env() {
        var doc = global.document, nop = function () {};
        var canvas = function () {
          var cvs = doc.createElement('canvas'), ctx = cvs.getContext('2d');
          // the design measures in "Geist"; this file registers the same font under a private name
          var proxy = { measureText: function (t) { return ctx.measureText(t); } };
          Object.defineProperty(proxy, 'font', { get: function () { return ctx.font; }, set: function (f) { ctx.font = String(f).replace('px Geist,', 'px "' + FAMILY + '", Geist,'); } });
          return { getContext: function () { return proxy; } };
        };
        return {
          window: { devicePixelRatio: 1, innerWidth: STAGE_W, innerHeight: STAGE_H, outerWidth: 0, top: null, addEventListener: nop, removeEventListener: nop, localStorage: { getItem: function () { return null; }, setItem: nop, removeItem: nop }, location: { search: '' } },
          document: { hidden: false, activeElement: null, fonts: null, addEventListener: nop, removeEventListener: nop, getElementById: function () { return null; }, createElement: function (tag) { return tag === 'canvas' ? canvas() : doc.createElement(tag); } },
          navigator: { userAgent: '', maxTouchPoints: 0 },
          URL: { createObjectURL: function () { return ''; }, revokeObjectURL: nop },
          Blob: function () {},
          setTimeout: function () { return 0; },
          clearTimeout: nop
        };
      }

      // The two sample changes, applied to whatever the design's own cfg() returns: every date string moves by
      // the same number of days, and the town placeholder is filled in. Nothing else is touched.
      var M4_TOWN_MARK = '[Venue town]';
      function m4Sample(o, fx) {
        if (typeof o === 'string') return /^\d{4}-\d{2}-\d{2}$/.test(o) ? isoShift(o, fx.shiftDays) : o.split(M4_TOWN_MARK).join(fx.town);
        if (Array.isArray(o)) return o.map(function (x) { return m4Sample(x, fx); });
        if (o && typeof o === 'object') { var r = {}; for (var k in o) r[k] = m4Sample(o[k], fx); return r; }
        return o;
      }
      // The two moments. "back" is the project's own dark board, M4-Dark.dc.html: a guest who follows,
      // returning on 25 Aug having last looked on 6 Aug. "first" is the component's defaults: 16 Jul, not yet
      // following. Both dates take the same shift as the sample.
      var M4_BACK = { previewDate: '2026-08-25', lastVisit: '2026-08-06' };
      function m4Instance(o) {
        var Component = m4Logic(m4Env());
        var cached = null;
        class Sample extends Component { cfg() { return cached || (cached = m4Sample(super.cfg(), o.fx)); } }
        var back = o.moment !== 'first';
        var props = {
          theme: o.theme, viewer: 'guest', preset: 'wedding', layout: o.layout, lastDays: 'details-first',
          previewDate: back ? isoShift(M4_BACK.previewDate, o.fx.shiftDays) : '',
          lastVisit: back ? isoShift(M4_BACK.lastVisit, o.fx.shiftDays) : '',
          follow: back ? 'following' : 'live'
        };
        var inst = new Sample(props);
        inst.setState({ vw: STAGE_W, vh: STAGE_H, zoomed: false });
        inst.restoreFollow();
        var vals = inst.renderVals();
        var cfg = inst.cfg(), T = inst.todayT();
        var ms = cfg.ms.map(function (x) { return { date: x.date, t: inst.parseDay(x.date) }; }).sort(function (a, b) { return a.t - b.t; });
        var lv = props.lastVisit ? inst.parseDay(props.lastVisit) : null;
        var d = new Date(T), iso = d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate());
        return {
          vals: vals, props: props, T: T, iso: iso, moment: back ? 'back' : 'first',
          // which milestones were ticked since the last visit: the same test the design applies for its own line
          isNew: ms.map(function (x) { return lv != null && lv < T && x.t < T && x.t >= lv; }),
          days: ms.map(function (x) { return Math.round((x.t - T) / DAY); }),
          facts: { design: 'm4', moment: back ? 'back' : 'first', today: iso, lastVisit: props.lastVisit || null, updated: cfg.updated,
            dates: ms.map(function (x, i) { return { title: vals.allRows[i].title, date: x.date, label: vals.allRows[i].date, status: vals.allRows[i].status, days: Math.round((x.t - T) / DAY) }; }) }
        };
      }

      // The template interpreter. Same rules as the design tool: {{a.b}} is a lookup, <sc-if> shows its
      // children when the value is truthy, <sc-for> repeats them, a hole in text becomes
      // <span class="sc-interp">, and text that is only line breaks is dropped. Departures, all so the page
      // is inert and can sit on a host page twice: no event handlers, no link targets, and ids get a suffix.
      var M4_ID_ATTRS = { id: 1, 'for': 1, 'aria-labelledby': 1, 'aria-describedby': 1, 'aria-controls': 1 };
      var M4_LINK_ATTRS = { href: 1, target: 1, rel: 1, download: 1 };
      function m4Lookup(scope, expr) {
        var t = String(expr).trim();
        if (t === 'true') return true;
        if (t === 'false') return false;
        if (t === 'null') return null;
        if (t === 'undefined' || !t) return undefined;
        if (t.charAt(0) === '!') return !m4Lookup(scope, t.slice(1));
        if (/^-?\d+(\.\d+)?$/.test(t)) return Number(t);
        var parts = t.split('.'), v = scope;
        for (var i = 0; i < parts.length; i++) { if (v == null) return undefined; v = v[parts[i]]; }
        return v;
      }
      function m4Attr(value, scope) {
        var whole = value.match(/^\s*\{\{([\s\S]+?)\}\}\s*$/);
        if (whole) return m4Lookup(scope, whole[1]);
        if (value.indexOf('{{') < 0) return value;
        return value.split(/\{\{([\s\S]+?)\}\}/g).map(function (part, i) { if (!(i & 1)) return part; var v = m4Lookup(scope, part); return v == null ? '' : v; }).join('');
      }
      function m4Walk(node, scope, out, id) {
        var doc = global.document, i, kids = node.childNodes;
        for (i = 0; i < kids.length; i++) {
          var k = kids[i];
          if (k.nodeType === 3) {
            var text = k.nodeValue || '';
            if (text.indexOf('{{') < 0) { if (text.trim() || text.indexOf(' ') > -1) out.appendChild(doc.createTextNode(text)); continue; }
            text.split(/\{\{([\s\S]+?)\}\}/g).forEach(function (part, j) {
              if (!(j & 1)) { if (part !== '') out.appendChild(doc.createTextNode(part)); return; }
              var v = m4Lookup(scope, part);
              if (v == null || typeof v === 'boolean') return;
              var hole = doc.createElement('span');
              hole.className = 'sc-interp';
              hole.textContent = String(v);
              out.appendChild(hole);
            });
            continue;
          }
          if (k.nodeType !== 1) continue;
          var tag = k.localName;
          if (tag === 'helmet' || tag === 'sc-helmet') continue;
          if (tag === 'sc-if') { if (m4Attr(k.getAttribute('value') || '', scope)) m4Walk(k, scope, out, id); continue; }
          if (tag === 'sc-for') {
            var list = m4Attr(k.getAttribute('list') || '', scope), as = k.getAttribute('as') || 'item';
            if (Array.isArray(list)) list.forEach(function (item, n) { var inner = Object.create(scope); inner[as] = item; inner.$index = n; m4Walk(k, inner, out, id); });
            continue;
          }
          var el = doc.importNode(k, false), attrs = Array.prototype.slice.call(k.attributes);
          for (var a = 0; a < attrs.length; a++) {
            var name = attrs[a].name, v = m4Attr(attrs[a].value, scope);
            if (name.slice(0, 2) === 'on' || name.slice(0, 5) === 'hint-' || (tag === 'a' && M4_LINK_ATTRS[name]) || v == null || v === false || typeof v === 'function') { el.removeAttribute(name); continue; }
            v = v === true ? '' : String(v);
            if (M4_ID_ATTRS[name]) v = v.split(/\s+/).filter(Boolean).map(function (x) { return x + '-' + id; }).join(' ');
            el.setAttribute(name, v);
          }
          // the design pulses its "next" dot on load; here the animation decides when
          if (el.classList && el.classList.contains('pulse')) { el.classList.remove('pulse'); el.setAttribute('data-b', 'pulse'); }
          out.appendChild(el);
          m4Walk(k, scope, el, id);
        }
      }
      var m4Parsed = null;
      function m4Render(vals, id) {
        if (!m4Parsed) { m4Parsed = global.document.createElement('template'); m4Parsed.innerHTML = M4_TEMPLATE; }
        // the template's root is the design's full-window element; the host shell stands in for it, so only
        // what is inside it is rendered
        var root = null, top = m4Parsed.content.children;
        for (var i = 0; i < top.length; i++) if (top[i].localName === 'div') root = top[i];
        var out = global.document.createDocumentFragment();
        m4Walk(root, vals, out, id);
        return out;
      }
      function kidsOf(el) { return el ? Array.prototype.slice.call(el.children) : []; }

      /* ── Master 4, the stage ──────────────────────────────────────────────────── */
      function m4StageBuild(canvas, m, id) {
        canvas.textContent = '';
        canvas.appendChild(m4Render(m.vals, id));
        // the design centres and scales this element in the window; here it simply fills the canvas
        var stage = canvas.children[1];
        stage.style.cssText = 'position: absolute; left: 0; top: 0; width: ' + STAGE_W + 'px; height: ' + STAGE_H + 'px';
        return stage;
      }
      function m4StageHooks(canvas) {
        var stage = canvas.children[1], main = stage.querySelector('main'), secs = kidsOf(main);
        var hero = secs[0], panel = secs[1], tl = secs[2], up = secs[3], follow = main.querySelector('section[id^="m4-follow"]');
        var count = kidsOf(hero)[2], countKids = kidsOf(count);
        var lis = kidsOf(tl.querySelector('ol'));
        var decor = kidsOf(tl.lastElementChild);
        var upHead = kidsOf(up)[0];
        return {
          eyebrow: kidsOf(hero)[0], title: kidsOf(hero)[1], big: countKids[1], bigText: countKids[1] && countKids[1].querySelector('.sc-interp'), unit: countKids[2],
          panel: kidsOf(panel), bar: panel.querySelector('.bar-fill'),
          rail: tl.querySelector('.rail'), doneRail: tl.querySelector('.rail-done'),
          nodes: lis.map(function (li) {
            var dot = li.querySelector('.dot'), wrap = dot ? dot.parentNode : null, label = li.lastElementChild, flag = null;
            kidsOf(li).forEach(function (s) { if (s !== wrap && s !== label && !s.classList.contains('sr') && s.getAttribute('aria-hidden')) flag = s; });
            return { li: li, x: parseFloat(li.style.left) + 14, dot: dot, label: label === wrap ? null : label, flag: flag };
          }),
          months: decor.filter(function (s) { return !s.querySelector('svg') && !!s.textContent.trim(); }),
          rules: decor.filter(function (s) { return !s.querySelector('svg') && !s.textContent.trim(); }),
          breaks: decor.filter(function (s) { return !!s.querySelector('svg'); }),
          upTitle: upHead ? kidsOf(upHead)[0] : null, upMeta: upHead ? upHead.querySelector('p') : null,
          rows: kidsOf(up.querySelector('ul')), upLine: up.querySelector(':scope > p'),
          follow: follow ? kidsOf(follow) : []
        };
      }
      // Stage. A guest coming back: about 4.3s of choreography, settled at about 6.9s. A first visit: about 3.3s and 6.0s.
      function m4StageClock(canvas, m, scaleNow) {
        var c = new Clock(), v = m.vals, h = m4StageHooks(canvas);
        var rise = function (el, at, dur, y) { c.tween(el, at, dur || 600, { o: [0, 1], y: [y == null ? 8 : y, 0] }); };

        // 1. who, and how long to go
        rise(h.eyebrow, 0, 600);
        rise(h.title, 60, 760, 12);
        rise(h.big, 140, 700, 16);
        var n = Number(v.big);
        if (h.bigText && String(n) === String(v.big) && n > 1) { var roll = roller(h.bigText, scaleNow); c.chan(roll.set, [{ at: 140, dur: 1700, from: countFrom(n), to: n }], roll.end); }
        rise(h.unit, 340, 640);
        h.panel.forEach(function (el, i) { rise(el, 300 + i * 60, 620); });

        // 2. the rail draws and every milestone still to come takes its place; all the labels arrive
        c.tween(h.rail, 420, 900, { sx: [0, 1], origin: '0 50%' });
        var done = [], nextNode = null;
        h.nodes.forEach(function (nd, i) {
          var k = v.nodes[i], at = 470 + i * 42;
          if (nd.label) rise(nd.label, at + 60, 560, 6);
          if (k.isDone || k.isPassed) done.push({ nd: nd, isNew: !!m.isNew[i] });
          else if (nd.dot && nd.dot.getAttribute('data-b') === 'pulse') nextNode = nd;
          else c.tween(nd.dot, at, 420, { o: [0, 1], s: [0.4, 1] });
        });

        // 3. what is done ticks in order while the darker rail and the progress bar fill with it. A returning
        //    guest sees what they had already seen first, then the line about what is new, then the new ticks.
        var x0 = h.nodes.length ? h.nodes[0].x : 0, railW = h.doneRail ? parseFloat(h.doneRail.style.width) : 0;
        var frac = function (nd) { return railW > 0 ? clamp01((nd.x - x0) / railW) : 0; };
        var t = 760, prev = 0, shownMeta = false;
        c.tween(h.doneRail, 0, 1, { sx: [0, 0], origin: '0 50%' });
        if (h.bar && done.length) c.tween(h.bar, 0, 1, { sx: [0, 0], origin: '0 50%' });
        done.forEach(function (d, k) {
          if (d.isNew && !shownMeta) {
            shownMeta = true; t += 100;
            c.tween(h.upTitle, t, 520, { o: [0, 1] });
            rise(h.upMeta, t, 640, 6);
            t += 280;
          }
          var f = frac(d.nd), step = d.isNew ? 200 : 120;
          if (f > prev) c.tween(h.doneRail, t, 320, { sx: [prev, f], origin: '0 50%' });
          c.tween(d.nd.dot, t + 80, 460, { o: [0, 1], s: [0.3, 1] });
          if (h.bar) c.tween(h.bar, t + 80, 520, { sx: [k / done.length, (k + 1) / done.length], origin: '0 50%' });
          prev = Math.max(prev, f); t += step;
        });
        if (h.doneRail && prev < 1) { c.tween(h.doneRail, t, 420, { sx: [prev, 1], origin: '0 50%' }); }

        // 4. the next milestone lands, with the design's own two soft pulses
        var tNext = t + 120;
        if (nextNode) {
          c.tween(nextNode.dot, tNext, 560, { o: [0, 1], s: [0.3, 1] });
          var pe = pulseEvent(nextNode.dot);
          if (pe) c.event(tNext + 80, pe);
        }
        h.nodes.forEach(function (nd) { if (nd.flag) rise(nd.flag, nd === nextNode ? tNext + 80 : tNext + 360, 480, 4); });
        h.months.forEach(function (el, i) { c.tween(el, tNext + 160 + i * 45, 520, { o: [0, 1] }); });
        h.rules.forEach(function (el, i) { c.tween(el, tNext + 200 + i * 40, 640, { sx: [0, 1], origin: '0 50%' }); });
        h.breaks.forEach(function (el, i) { c.tween(el, tNext + 420 + i * 60, 480, { o: [0, 1] }); });

        // 5. what is coming up, in order
        var tUp = tNext + 420;
        if (!shownMeta) { c.tween(h.upTitle, tUp, 520, { o: [0, 1] }); c.tween(h.upMeta, tUp + 60, 520, { o: [0, 1] }); }
        h.rows.forEach(function (el, i) { rise(el, tUp + 110 + i * 130, 640, 10); });
        if (h.upLine) rise(h.upLine, tUp + 110, 640, 10);

        // 6. follow along: what you will get, then the state
        var tSide = tUp + 560;
        h.follow.forEach(function (el, i) {
          var at = tSide + i * 150;
          if (i === 0) { c.tween(el, at, 520, { o: [0, 1] }); return; }
          rise(el, at, 600, 6);
          var tick = el.querySelector('svg[width="11"]'), who = tick ? kidsOf(el)[1] : null, undo = tick ? el.querySelector('button') : null;
          if (tick) { c.tween(tick.parentNode, at + 320, 520, { o: [0, 1], s: [0.3, 1] }); c.tween(who, at + 400, 560, { o: [0, 1], x: [-6, 0] }); c.tween(undo, at + 560, 480, { o: [0, 1] }); }
        });
        return c;
      }

      /* ── Master 4, its own phone page inside the device ───────────────────────── */
      var M4_STATUS_H = 54, M4_SAFE_H = 34;
      function m4PhonePage(canvas, m, id) {
        canvas.innerHTML = DEVICE_OPEN + '<div class="ph-view"><div class="ph-content ph-page"></div></div><div class="ph-top ph-top-plain">' + DEVICE_STATUS + '<span class="ph-hair"></span></div><div class="ph-safe" aria-hidden="true"></div>' + DEVICE_CLOSE;
        var content = canvas.querySelector('.ph-page'), hair = canvas.querySelector('.ph-hair');
        content.appendChild(m4Render(m.vals, id));
        var page = content.children[1], main = page.querySelector('main'), secs = kidsOf(main);
        var hero = secs[0], list = main.querySelector('ol'), tlSec = list ? list.parentNode : null;
        var card = main.querySelector('[role=progressbar]'), cardSec = card ? card.parentNode : null;
        var fySec = null, followSec = main.querySelector('section[id^="m4-follow"]');
        secs.forEach(function (s) { var h2 = s.querySelector(':scope > h2'); if (h2 && /^m4-fy-h/.test(h2.id)) fySec = s; });

        function setScroll(y) {
          content.style.transform = 'translate3d(0,' + (-y).toFixed(2) + 'px,0)';
          hair.style.opacity = clamp01((y - 40) / 24).toFixed(3);
        }
        function measure(scaleNow) {
          var k = scaleNow(), cr = content.getBoundingClientRect();
          if (!(k > 0) || !(cr.height > 0)) return { ok: false, restY: 0, midY: 0, maxY: 0 };
          var topOf = function (el) { return (el.getBoundingClientRect().top - cr.top) / k; };
          var maxY = Math.max(0, Math.round(cr.height / k - SCREEN_H));
          // Rest with the milestones heading just under the status bar, so the list, the calendar card and,
          // when it fits, the "For you" block share the screen. If the next block down would only poke its
          // heading in above the home indicator, rest a little higher so the screen ends on a clean gap.
          var tlTop = topOf(tlSec), restY = tlTop - M4_STATUS_H - 14, floor = SCREEN_H - M4_SAFE_H;
          kidsOf(main).forEach(function (sec) {
            var at = topOf(sec) - restY;
            if (topOf(sec) > tlTop && at > floor - 72 && at < floor + 2) restY = Math.max(tlTop - M4_STATUS_H - 60, topOf(sec) - floor - 2);
          });
          restY = Math.min(maxY, Math.max(0, Math.round(restY)));
          return { ok: true, restY: restY, midY: Math.round(restY * 0.5), maxY: maxY };
        }
        // The choreography takes about 4.5s; the halo's second pulse fades out at about 7.3s.
        function clock(geo, scaleNow) {
          var c = new Clock(), v = m.vals;
          var rise = function (el, at, dur, y) { c.tween(el, at, dur || 600, { o: [0, 1], y: [y == null ? 10 : y, 0] }); };
          // 1. the page arrives and the count settles
          kidsOf(hero).forEach(function (el, i) { rise(el, 40 + i * 90, 700, 12); });
          var bigText = kidsOf(kidsOf(hero)[2])[1], n = Number(v.big);
          bigText = bigText && bigText.querySelector('.sc-interp');
          if (bigText && String(n) === String(v.big) && n > 1) { var roll = roller(bigText, scaleNow); c.chan(roll.set, [{ at: 200, dur: 1700, from: countFrom(n), to: n }], roll.end); }
          if (tlSec) kidsOf(kidsOf(tlSec)[0]).forEach(function (el, i) { rise(el, 560 + i * 90, 600, 6); });
          var rows = kidsOf(list);
          rows.forEach(function (li, i) { rise(kidsOf(li)[0], 700 + i * 70, 600, 8); rise(kidsOf(li)[2], 700 + i * 70, 600, 8); });

          // 2. first flick: the list. Its rail draws down, what is done is ticked, the next one lands
          var S1 = 1650, S2 = 2950, HOP = 1250;
          c.chan(setScroll, [{ at: S1, dur: HOP, from: 0, to: geo.midY }, { at: S2, dur: HOP, from: geo.midY, to: geo.restY }]);
          var tNext = S1 + 760;
          rows.forEach(function (li, i) {
            var mid = kidsOf(li)[1], at = 860 + i * 110;
            Array.prototype.forEach.call(mid.querySelectorAll('.vline, .vline-done'), function (ln, j) { c.tween(ln, at + j * 80, 520, { sy: [0, 1], origin: '50% 0' }); });
            var dot = mid.querySelector('.dot');
            if (!dot) return;
            if (dot.getAttribute('data-b') === 'pulse') {
              c.tween(dot, tNext, 560, { o: [0, 1], s: [0.3, 1] });
              var pe = pulseEvent(dot);
              if (pe) c.event(tNext + 120, pe);
            } else c.tween(dot, at, 460, { o: [0, 1], s: [0.3, 1] });
            Array.prototype.forEach.call(li.querySelectorAll('.tag'), function (tag) { c.tween(tag, tNext + 140 + i * 90, 520, { o: [0, 1], s: [0.8, 1] }); });
          });

          // 3. second flick, to rest: the calendar card fills its bar, then the one thing to do
          if (cardSec) {
            rise(cardSec, S2 + 150, 700, 12);
            c.tween(card.querySelector('.bar-fill'), S2 + 420, 760, { sx: [0, 1], origin: '0 50%' });
          }
          if (fySec) {
            c.tween(kidsOf(fySec)[0], S2 + 520, 520, { o: [0, 1] });
            kidsOf(fySec.querySelector('ul')).forEach(function (li, i) {
              var cells = kidsOf(li).filter(function (s) { return !s.classList.contains('sr'); });
              rise(cells[0], S2 + 640 + i * 200, 640, 8);
              kidsOf(cells[1]).forEach(function (ln, j) { rise(ln, S2 + 720 + i * 200 + j * 90, 600, 6); });
            });
          }
          return c;
        }
        return { facts: m.facts, measure: measure, clock: clock, scrollTo: function (where, geo) { setScroll(where === 'top' ? 0 : where === 'end' ? geo.maxY : geo.restY); }, followSec: followSec };
      }

      /* ── Master 4 in the redesigned phone: its words and marks, this file's layout ── */
      var M4_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      var M4_DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      function m4PhoneModel(m) {
        var v = m.vals, byTitle = function (list, title) { for (var i = 0; i < (list || []).length; i++) if (list[i].title === title) return list[i]; return null; };
        // a note the design prints under a row in its own list: its sub line without the "In 4 days" lead
        var listNote = function (title) { var r = byTitle(v.vrows, title); return r && r.sub ? r.sub.split(' · ').filter(function (x) { return !/^(In \d+ days|Tomorrow|Deadline passed)$/.test(x); }).join(' · ') : ''; };
        var nextIdx = -1, lastDone = -1;
        // "New since your last visit: A and B" on the design's own page; here each of those rows says so
        var metaNew = /^New since/.test(v.listMeta || ''), newWords = metaNew ? String(v.listMeta).split(':')[0] : '';
        var rows = v.nodes.map(function (nd, i) {
          var all = v.allRows[i], bits = all.date.split(' '), isFinal = !!nd.isFinal, done = nd.isDone || nd.isPassed || m.days[i] < 0;
          var isNext = !done && nextIdx < 0;
          if (isNext) nextIdx = i;
          if (done) lastDone = i;
          var fy = byTitle(v.fyRows, nd.title), up = byTitle(v.rows, nd.title);
          var isNew = !!m.isNew[i];
          var prev = i > 0 ? v.allRows[i - 1].date.split(' ') : null;
          var monthsBetween = prev ? (Number(bits[3]) * 12 + M4_MONTHS.indexOf(bits[2])) - (Number(prev[3]) * 12 + M4_MONTHS.indexOf(prev[2])) : 0;
          return {
            i: i, title: nd.title, sr: nd.sr, done: done, passed: !!nd.isPassed, isNext: isNext, isFinal: isFinal, forYou: !done && !!fy, isNew: !!m.isNew[i],
            strong: isNext || isFinal || (!done && !!fy), date: bits.slice(0, 3).join(' ') + (isFinal && v.heroDate.indexOf(' · ') > -1 ? ' · ' + v.heroDate.split(' · ')[1] : ''),
            days: m.days[i], word: m.days[i] === 0 ? 'Today' : 'Next', note: done ? (isNew ? newWords : '') : ((fy && fy.note) || (up && up.note) || listNote(nd.title)), remind: fy ? (fy.remindText || '') : '',
            mon: (!prev || prev[2] !== bits[2] || prev[3] !== bits[3]) ? bits[2] : '',
            // a gap of more than a month gets the design's own break mark, as on its month line
            gap: monthsBetween > 1 ? [{ brk: true, text: '', past: false }] : []
          };
        });
        // a break above the next milestone is behind today, like every break above a done one
        rows.forEach(function (r) { if (r.gap.length) r.gap[0].past = r.i <= lastDone + 1; });
        var d = new Date(m.T);
        var unit = String(v.unit1 || '');
        return {
          lang: 'm4', facts: m.facts, eyebrow: v.eyebrow, title: v.title, titleLong: String(v.title).length > 22, countSr: v.countSr,
          big: v.big, isWord: String(Number(v.big)) !== String(v.big), days: Number(v.big), unit1: unit, unit2: v.unit2,
          panelLong: v.heroDate.split(' · ')[0], timeText: v.heroDate.split(' · ')[1] || '', placeText: v.place,
          listHeading: v.listHeading, progressShort: v.progressText, progressText: v.progressText, total: v.total, doneCount: v.doneCount, pct: v.total ? Math.round((v.doneCount / v.total) * 100) : 0,
          meta: metaNew ? '' : (v.listMeta || ''), metaNew: false,
          vrows: rows, todayBefore: nextIdx > 0 ? nextIdx : -1, todayText: M4_DAYS[d.getUTCDay()] + ' ' + d.getUTCDate() + ' ' + M4_MONTHS[d.getUTCMonth()], nextIdx: nextIdx, lastDone: lastDone,
          fyWord: v.fyHeading, sideHeading: v.followHeading, followLead: v.fFollowing ? v.followingLine : v.followPitch, fFollowing: !!v.fFollowing, followName: v.followName,
          nextEmailGuest: v.hasNextEmailGuest ? v.nextEmailGuest : '', submitLabel: v.submitLabel, trustText: v.trustText,
          hasUpdated: false, updated: '', showCal: v.showCal, calLabel: v.calLabel, hasGift: v.hasCredit, giftLead: v.giftLead, giftName: v.giftName
        };
      }


      /* ── Pages: one per design and view. Each renders into the canvas and hands back what the shell needs:
            facts      the dates on show
            measure()  geometry that depends on layout (phones only); { ok: false } while nothing has a size
            clock()    the animation
            scrollTo() where a settled phone rests                                                          */
      function stagePage(canvas, facts, makeClock) {
        return { facts: facts, measure: function () { return { ok: true }; }, clock: function (geo, scaleNow) { return makeClock(scaleNow); }, scrollTo: function () {} };
      }
      // The redesigned phone, in either design's words. `fits` says how much list may sit between the top bar
      // and the dock at rest: the page rests on the earliest milestone from which everything below still fits.
      function redesignPage(canvas, v, id) {
        canvas.innerHTML = phoneHTML(v, id);
        var content = canvas.querySelector('.ph-content'), brand = canvas.querySelector('[data-b=brand]'), compact = canvas.querySelector('[data-b=compact]'), hair = canvas.querySelector('[data-b=hair]');
        function setScroll(y) {
          content.style.transform = 'translate3d(0,' + (-y).toFixed(2) + 'px,0)';
          var k = clamp01((y - 62) / 44);
          brand.style.opacity = (1 - clamp01((y - 40) / 36)).toFixed(3);
          compact.style.opacity = k.toFixed(3);
          compact.style.transform = 'translate3d(0,' + ((1 - k) * 6).toFixed(2) + 'px,0)';
          hair.style.opacity = clamp01(y / 20).toFixed(3);
        }
        function measure(scaleNow) {
          var k = scaleNow();
          var none = { centers: [], fillLen: 0, restY: 0, midY: 0, maxY: 0, ok: false };
          if (!(k > 0)) return none;
          var list = canvas.querySelector('.ph-list'), follow = canvas.querySelector('.ph-follow'), sec = canvas.querySelector('.ph-sec');
          sec.style.paddingBottom = '';
          var lr = list.getBoundingClientRect(), cr = content.getBoundingClientRect();
          if (!(cr.height > 0)) return none;
          var mid = function (elm) { var r = elm.getBoundingClientRect(); return (r.top + r.height / 2 - lr.top) / k; };
          var rows = Array.prototype.slice.call(canvas.querySelectorAll('[data-a=vrow]'));
          var centers = rows.map(function (li) { return mid(li.querySelector('.ph-node')); });
          var rail = canvas.querySelector('[data-a=rail]'), fill = canvas.querySelector('[data-a=fill]'), today = canvas.querySelector('[data-a=today]');
          var first = centers[0], lastC = centers[centers.length - 1];
          rail.style.top = first.toFixed(2) + 'px'; rail.style.height = Math.max(0, lastC - first).toFixed(2) + 'px';
          var fillLen = 0;
          if (today) fillLen = mid(today) - first;
          else if (v.lastDone > 0) fillLen = centers[v.lastDone] - first;
          fill.style.top = first.toFixed(2) + 'px'; fill.style.height = Math.max(0, fillLen).toFixed(2) + 'px';
          var maxY = Math.max(0, Math.round(cr.height / k - SCREEN_H));
          var topOf = function (elm) { return (elm.getBoundingClientRect().top - cr.top) / k; };
          var a = Math.max(0, v.nextIdx - 1);
          if (v.lang === 'm4') {
            // as many done milestones above the next one as still leave the last row clear of the dock
            var listBottom = (lr.bottom - cr.top) / k, room = SCREEN_H - BAR_BOTTOM - 4 - 138;
            while (a > 0 && listBottom - topOf(rows[a - 1]) <= room) a -= 1;
            while (a < v.nextIdx - 1 && listBottom - topOf(rows[a]) > room) a += 1;
          }
          var restY = Math.max(0, Math.round(topOf(rows[a] || rows[0]) - BAR_BOTTOM - 4));
          // at rest the next section must stay out of sight behind the dock, not poke its heading in above it
          var short = follow ? restY + (SCREEN_H - 108) - topOf(follow) : 0;
          if (short > 0) { sec.style.paddingBottom = Math.ceil(short) + 'px'; maxY = Math.max(0, Math.round(content.getBoundingClientRect().height / k - SCREEN_H)); }
          restY = Math.min(maxY, restY);
          var midY = Math.min(restY, Math.max(0, Math.round(topOf(sec) - BAR_BOTTOM - 18)));
          return { centers: centers, fillLen: fillLen, restY: restY, midY: midY, maxY: maxY, ok: true };
        }
        return {
          facts: v.facts, measure: measure,
          clock: function (geo, scaleNow) { return phoneClock(canvas, v, geo, setScroll, scaleNow); },
          scrollTo: function (where, geo) { setScroll(where === 'top' ? 0 : where === 'end' ? geo.maxY : geo.restY); }
        };
      }

      /* ── Mount ──────────────────────────────────────────────────────────────── */
      var fontsReady = null;
      function whenFonts() {
        if (fontsReady) return fontsReady;
        var f = document.fonts;
        if (!f || !f.load) return (fontsReady = Promise.resolve());
        var loads = Promise.all([f.load('400 16px "' + FAMILY + '"'), f.load('600 16px "' + FAMILY + '"')]).then(function () {}, function () {});
        var cap = new Promise(function (r) { setTimeout(r, 3000); });
        return (fontsReady = Promise.race([loads, cap]));
      }
      function reducedMotion() { try { return global.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } }

      function mount(el, opts) {
        if (!el) throw new Error('SignalTimeline.mount needs an element');
        opts = opts || {};
        var view = opts.view === 'phone' ? 'phone' : 'stage';
        var theme = opts.theme === 'light' ? 'light' : 'dark';
        var design = opts.design === 'm3' ? 'm3' : 'm4';
        var moment = opts.moment === 'first' ? 'first' : 'back';                      // Master 4 only
        var phone = design === 'm3' || opts.phone === 'redesign' ? 'redesign' : 'm4';   // Master 3 has only the redesign
        var still = opts.still === 'top' || opts.still === 'end' ? opts.still : 'rest';
        var fx = { shiftDays: SHIFT_DAYS, town: TOWN };
        if (opts.fixture) { if (opts.fixture.shiftDays != null) fx.shiftDays = opts.fixture.shiftDays; if (opts.fixture.town != null) fx.town = opts.fixture.town; }
        var CW = view === 'phone' ? PHONE_W : STAGE_W, CH = view === 'phone' ? PHONE_H : STAGE_H;
        var id = ++uid;

        // fit "none": the canvas stays at its own size (1440 x 810, or 418 x 868) with no transform at all,
        // so a host that scales its slide with CSS zoom gets whole-pixel hairlines.
        var native = opts.fit === 'none';
        var contain = !native && (opts.fit === 'contain' || (opts.fit !== 'width' && !el.firstElementChild && el.clientHeight > 8));
        var root = document.createElement('div');
        // signal-timeline is the stable class on every root; m3 or m4 is the design's own root class
        root.className = 'signal-timeline ' + design + ' ' + theme + ' tl tl-' + view + (view === 'phone' ? ' tl-phone-' + phone : '');
        root.setAttribute('data-m3-view', view);
        root.setAttribute('data-m3-design', design);
        root.setAttribute('data-timeline-design', design);
        if (design === 'm4') root.setAttribute('data-timeline-moment', moment);
        root.setAttribute('role', 'group');
        root.setAttribute('aria-label', 'Sample: a shared wedding timeline page' + (view === 'phone' ? ', on a phone' : ''));
        var canvas = document.createElement('div');
        canvas.className = 'tl-canvas';
        root.appendChild(canvas);
        if (contain) root.style.height = '100%';
        if (native) { root.style.width = CW + 'px'; root.style.height = CH + 'px'; }
        setState('settled');
        el.appendChild(root);

        // How many screen pixels one canvas pixel covers right now: our own transform, any transform
        // above us and any CSS zoom on the host, all in one number. 0 while nothing is laid out.
        function scaleNow() { return canvas.getBoundingClientRect().width / CW; }
        function layout() {
          var w = root.clientWidth;
          if (!w) return;
          if (built && !measured) remeasure();
          if (native) { canvas.style.transform = 'none'; return; }
          var s, x = 0, y = 0;
          if (contain) { var hh = root.clientHeight; s = Math.min(w / CW, hh / CH); x = (w - CW * s) / 2; y = (hh - CH * s) / 2; }
          else { s = w / CW; root.style.height = (CH * s).toFixed(2) + 'px'; }
          canvas.style.transform = (s === 1 && !x && !y) ? 'none' : 'translate(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px) scale(' + s.toFixed(5) + ')';
        }
        layout();
        var ro = null;
        if (global.ResizeObserver) { ro = new ResizeObserver(layout); ro.observe(root); }
        else global.addEventListener('resize', layout);

        var dead = false, built = false, measured = false, wanted = null, page = null, clock = null, total = 0, raf = 0, tail = 0, io = null, geo = null;
        var waiters = [];

        // data-m3-state is the name the deck shell already reads; data-timeline-state says the same thing
        function setState(st) { root.setAttribute('data-m3-state', st); root.setAttribute('data-timeline-state', st); }
        function release() { var w = waiters; waiters = []; for (var i = 0; i < w.length; i++) w[i](api); }

        function build() {
          if (design === 'm3') {
            var v = model(fixture(fx));
            v.lang = 'm3';
            if (view === 'phone') page = redesignPage(canvas, v, id);
            else { canvas.innerHTML = stageHTML(v, id); page = stagePage(canvas, v.facts, function (sn) { return stageClock(canvas, v, sn); }); }
          } else {
            var m = m4Instance({ theme: theme, layout: view === 'phone' ? 'stack' : 'stage', moment: moment, fx: fx });
            if (view === 'stage') { m4StageBuild(canvas, m, id); page = stagePage(canvas, m.facts, function (sn) { return m4StageClock(canvas, m, sn); }); }
            else if (phone === 'm4') page = m4PhonePage(canvas, m, id);
            else page = redesignPage(canvas, m4PhoneModel(m), id);
          }
          makeClock();
          built = true;
          layout();
        }
        function makeClock() {
          geo = page.measure(scaleNow);
          measured = !!geo.ok;
          clock = page.clock(geo, scaleNow);
          total = clock.end;
          clock.events.forEach(function (e) { total = Math.max(total, e.at + (e.tail || 0)); });
          api.duration = total; api.choreography = clock.end;
        }
        // A phone built while its slide was hidden had no size to measure. Now it does.
        function remeasure() {
          var state = root.getAttribute('data-m3-state'), running = !!raf || !!tail;
          stop();
          clock.rest(false);
          makeClock();
          if (running) play(); else if (state === 'playing') arm(); else settle();
        }
        function stop() {
          if (raf) { global.cancelAnimationFrame(raf); raf = 0; }
          if (tail) { global.clearTimeout(tail); tail = 0; }
          if (io) { io.disconnect(); io = null; }
        }
        // Jump to the finished page: nothing in flight, every style at rest. Cheap enough to call often.
        function settle(where) {
          if (!built) { wanted = { kind: 'settle', where: where }; return api; }
          stop();
          clock.rest(false);
          page.scrollTo(where || still, geo);
          setState('settled');
          release();
          return api;
        }
        // Run the animation from the start. Resolves when it has settled (or was cut short).
        function play() {
          var done = new Promise(function (res) { waiters.push(res); });
          if (!built) { wanted = { kind: 'play' }; return done; }
          if (reducedMotion()) { settle(); return done; }
          stop();
          clock.rest(false);
          clock.render(0, false);
          setState('playing');
          var t0 = null;
          var frame = function (now) {
            if (t0 == null) t0 = now;
            var t = now - t0;
            if (t < clock.end) { clock.render(t, false); raf = global.requestAnimationFrame(frame); return; }
            raf = 0;
            clock.render(clock.end, false);
            clock.rest(true);
            tail = global.setTimeout(function () { tail = 0; clock.rest(false); setState('settled'); release(); }, Math.max(0, total - t));
          };
          raf = global.requestAnimationFrame(frame);
          return done;
        }
        // Hold one exact moment of the animation, for filming it frame by frame.
        function seek(ms) {
          if (!built) { wanted = { kind: 'seek', ms: ms }; return api; }
          stop();
          setState(ms >= total ? 'settled' : 'playing');
          clock.render(Math.max(0, ms), true);
          return api;
        }
        function arm() {
          clock.render(0, false);
          setState('playing');
          if (!global.IntersectionObserver) { play(); return; }
          io = new IntersectionObserver(function (entries) {
            for (var i = 0; i < entries.length; i++) if (entries[i].isIntersecting) { play(); return; }
          }, { threshold: 0.3 });
          io.observe(root);
        }
        function destroy() {
          dead = true; stop();
          if (clock) clock.rest(false);
          release();
          if (ro) ro.disconnect(); else global.removeEventListener('resize', layout);
          if (root.parentNode) root.parentNode.removeChild(root);
        }

        var api = { play: play, settle: settle, destroy: destroy, seek: seek, el: root, design: design, duration: 0, choreography: 0, facts: null, ready: null };
        api.ready = whenFonts().then(function () {
          if (dead) return api;
          build();
          api.facts = page.facts;
          if (wanted && wanted.kind === 'seek') seek(wanted.ms);
          else if (wanted && wanted.kind === 'settle') settle(wanted.where);
          else if (wanted && wanted.kind === 'play') play();
          else if (opts.animate === false || reducedMotion()) settle();
          else arm();
          return api;
        });
        return api;
      }

      global.SignalTimeline = { mount: mount, easing: 'cubic-bezier(0.23, 1, 0.32, 1)', version: '2.0.0', designs: ['m4', 'm3'] };
    })(window);
