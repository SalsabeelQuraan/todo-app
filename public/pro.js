// ToDo-App - public/pro.js
(function () {
    'use strict';
    var $ = function (id) { return document.getElementById(id); };
    var RANK = { high: 0, medium: 1, low: 2 };
    var day = function (d) { return new Date(d).toLocaleDateString('en-CA'); };

    var css = document.createElement('style');
    css.textContent =
        '.pro{background:var(--card);border:1px solid var(--border);border-radius:var(--r-lg);padding:16px;margin-bottom:16px}' +
        '.pro-top{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap}' +
        '.bars{display:flex;gap:8px;height:90px;margin-top:12px;align-items:flex-end}' +
        '.bar{flex:1;text-align:center;font-size:.7rem;color:var(--muted)}' +
        '.bar i{display:block;background:var(--primary);border-radius:4px 4px 0 0;min-height:3px}' +
        '.hint{font-size:.75rem;color:var(--muted)}' +
        '.focus{position:fixed;inset:0;z-index:100;background:var(--bg);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:20px;padding:24px;text-align:center}' +
        '.focus b{font-size:5rem;font-variant-numeric:tabular-nums}';
    document.head.appendChild(css);

    var box = document.createElement('section');
    box.className = 'pro';
    box.innerHTML =
        '<div class="pro-top"><span id="proStats">Loading your progress...</span>' +
        '<button type="button" class="btn-primary" id="focusBtn">Start focus</button></div>' +
        '<div class="bars" id="proBars"></div>';
    document.querySelector('.todo-box').before(box);

    var hint = document.createElement('div');
    hint.className = 'hint';
    hint.textContent = 'Quick add: Finish report tomorrow #work !high';
    $('taskForm').appendChild(hint);

    /* Smart quick add: runs before script.js reads the fields */
    $('taskForm').addEventListener('submit', function () {
        var cat = $('taskCategory'), pri = $('taskPriority'), due = $('taskDue');
        var old = [cat.value, pri.value];
        var words = $('taskInput').value.trim().split(/\s+/).filter(function (w) {
            var k = w.toLowerCase(), m;
            if ((m = k.match(/^#(work|study|personal)$/))) cat.value = m[1];
            else if ((m = k.match(/^!(high|medium|low)$/))) pri.value = m[1];
            else if (['today', 'اليوم'].indexOf(k) > -1) due.value = day(Date.now());
            else if (['tomorrow', 'بكرا', 'بكرة'].indexOf(k) > -1) {
                var t = new Date();
                t.setDate(t.getDate() + 1);
                due.value = day(t);
            } else return true;
            return false;
        });
        $('taskInput').value = words.join(' ');
        setTimeout(function () { cat.value = old[0]; pri.value = old[1]; }, 0);
    }, true);

    var tasks = [];
    async function refresh() {
        try {
            var res = await fetch('/tasks');
            if (!res.ok) throw new Error();
            tasks = await res.json();
        } catch (e) {
            $('proStats').textContent = 'Progress is unavailable. Check the server.';
            return;
        }
        var counts = {};
        tasks.forEach(function (t) {
            if (t.completed_at) counts[day(t.completed_at)] = (counts[day(t.completed_at)] || 0) + 1;
        });
        var days = [], d = new Date();
        for (var i = 6; i >= 0; i--) {
            var x = new Date(d);
            x.setDate(d.getDate() - i);
            days.push(x);
        }
        var max = Math.max(1, ...days.map(function (x) { return counts[day(x)] || 0; }));
        $('proBars').innerHTML = days.map(function (x) {
            var n = counts[day(x)] || 0;
            return '<div class="bar">' + n + '<i style="height:' + (n / max) * 55 + 'px"></i>' +
                x.toLocaleDateString('en', { weekday: 'short' }) + '</div>';
        }).join('');

        var streak = 0, s = new Date();
        if (!counts[day(s)]) s.setDate(s.getDate() - 1);
        while (counts[day(s)]) { streak++; s.setDate(s.getDate() - 1); }
        var late = tasks.filter(function (t) { return !t.done && t.due_date && t.due_date < day(d); }).length;
        $('proStats').textContent = '🔥 Streak: ' + streak + ' day(s). Overdue: ' + late;
    }

    /* Focus mode: picks the most urgent task */
    $('focusBtn').addEventListener('click', function () {
        var next = tasks.filter(function (t) { return !t.done; }).sort(function (a, b) {
            return (a.due_date || '9999').localeCompare(b.due_date || '9999') || RANK[a.priority] - RANK[b.priority];
        })[0];
        if (!next) {
            $('proStats').textContent = 'No open tasks. Add one to start focusing.';
            return;
        }
        var o = document.createElement('div');
        o.className = 'focus';
        o.setAttribute('role', 'dialog');
        o.innerHTML = '<h2></h2><b>25:00</b><button class="btn-primary">Mark as done</button><button class="btn-cancel">Leave focus</button>';
        o.querySelector('h2').textContent = next.title;
        document.body.appendChild(o);
        var end = Date.now() + 25 * 60000;
        var timer = setInterval(function () {
            var left = Math.max(0, Math.round((end - Date.now()) / 1000));
            o.querySelector('b').textContent = Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0');
            if (!left) clearInterval(timer);
        }, 500);
        o.querySelector('.btn-cancel').onclick = function () { clearInterval(timer); o.remove(); };
        o.querySelector('.btn-primary').onclick = async function () {
            var res = await fetch('/tasks/' + next.id, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ done: true }),
            }).catch(function () {});
            if (res && res.ok) location.reload();
            else o.querySelector('h2').textContent = 'Could not save. Try again.';
        };
    });

    var wait;
    new MutationObserver(function () {
        clearTimeout(wait);
        wait = setTimeout(refresh, 200);
    }).observe($('taskList'), { childList: true });
    refresh();
})();