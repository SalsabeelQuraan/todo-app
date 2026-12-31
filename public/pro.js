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
        '.focus b{font-size:5rem;font-variant-numeric:tabular-nums}' +
        '.focus-status{font-size:1rem;color:var(--muted);min-height:1.5em}';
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

    $('taskForm').addEventListener('submit', function () {
        var cat = $('taskCategory'), pri = $('taskPriority'), due = $('taskDue');
        var old = [cat.value, pri.value, due.value];
        var rawInput = $('taskInput').value;
        var matchedDue = false;

        var words = rawInput.trim().split(/\s+/).filter(function (w) {
            var k = w.toLowerCase(), m;
            var clean = k.replace(/^[,.;:!?]+|[,.;:!?]+$/g, '');
            if ((m = k.match(/^#(work|study|personal)$/))) {
                cat.value = m[1];
                return false;
            }
            if ((m = k.match(/^!(high|medium|low)$/))) {
                pri.value = m[1];
                return false;
            }
            if (['today', 'اليوم'].indexOf(clean) > -1 && clean === k) {
                due.value = day(Date.now());
                matchedDue = true;
                return false;
            }
            if (['tomorrow', 'بكرا', 'بكرة'].indexOf(clean) > -1 && clean === k) {
                var t = new Date();
                t.setDate(t.getDate() + 1);
                due.value = day(t);
                matchedDue = true;
                return false;
            }
            return true;
        });

        var cleaned = words.join(' ');
        if (cleaned) {
            $('taskInput').value = cleaned;
        }

        setTimeout(function () {
            cat.value = old[0];
            pri.value = old[1];
            if (!matchedDue) due.value = old[2];
            if ($('taskInput').value === cleaned && cleaned !== rawInput) {
                $('taskInput').value = rawInput;
                due.value = old[2];
            }
        }, 400);
    }, true);

    var tasks = [];
    async function refresh() {
        var done;
        try {
            var res = await Promise.all([fetch('/tasks'), fetch('/tasks/stats')]);
            if (!res[0].ok || !res[1].ok) throw new Error();
            tasks = await res[0].json();
            done = await res[1].json();
        } catch (e) {
            $('proStats').textContent = 'Progress is unavailable. Check the server.';
            return;
        }

        var counts = {};
        done.forEach(function (t) {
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
        o.innerHTML =
            '<h2></h2><b>25:00</b><div class="focus-status" aria-live="polite"></div>' +
            '<button class="btn-primary">Mark as done</button><button class="btn-cancel">Leave focus</button>';
        o.querySelector('h2').textContent = next.title;
        document.body.appendChild(o);

        var end = Date.now() + 25 * 60000;
        var timer = setInterval(function () {
            var left = Math.max(0, Math.round((end - Date.now()) / 1000));
            o.querySelector('b').textContent = Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0');
            if (!left) {
                clearInterval(timer);
                o.querySelector('.focus-status').textContent = "Time's up";
            }
        }, 500);

        o.querySelector('.btn-cancel').onclick = function () { clearInterval(timer); o.remove(); };
        o.querySelector('.btn-primary').onclick = async function () {
            var res = await fetch('/tasks/' + next.id, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ done: true }),
            }).catch(function () {});
            if (res && res.ok) {
                clearInterval(timer);
                o.remove();
                document.dispatchEvent(new Event('tasks:changed'));
                location.reload();
            } else {
                o.querySelector('.focus-status').textContent = 'Could not save. Try again.';
            }
        };
    });

    var wait;
    document.addEventListener('tasks:changed', function () {
        clearTimeout(wait);
        wait = setTimeout(refresh, 300);
    });
    refresh();
})();