// ToDo-App - public/session.js
(function () {
    'use strict';
    var realFetch = window.fetch.bind(window);
    window.fetch = async function (url, opts) {
        var res = await realFetch(url, opts);
        if (res.status === 401) location.replace('/login.html');
        return res;
    };

    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn-cancel';
    btn.textContent = 'Log out';
    btn.style.cssText = 'position:absolute;top:0;left:0';
    btn.onclick = async function () {
        try {
            var res = await realFetch('/auth/logout', { method: 'POST' });
            if (res.ok) return location.replace('/login.html');
        } catch (e) {}
        alert('Could not log out. Try again.');
    };
    document.querySelector('header').appendChild(btn);
})();