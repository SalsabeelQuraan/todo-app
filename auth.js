// ToDo-App - auth.js
const crypto = require('crypto');
const { promisify } = require('util');
const express = require('express');

const scrypt = promisify(crypto.scrypt);
const COOKIE = 'sid';
const MAX_AGE = 7 * 24 * 60 * 60 * 1000;
const sha = (s) => crypto.createHash('sha256').update(s).digest('hex');
const wrap = (fn) => (req, res, next) => fn(req, res, next).catch(next);

async function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
    const key = await scrypt(password, salt, 64);
    return salt + ':' + key.toString('hex');
}
async function checkPassword(password, stored) {
    const hash = await hashPassword(password, stored.split(':')[0]);
    return crypto.timingSafeEqual(Buffer.from(hash), Buffer.from(stored));
}
function readToken(req) {
    const m = (req.headers.cookie || '').match(/(?:^|;\s*)sid=([a-f0-9]{64})/);
    return m ? m[1] : null;
}
const cookieOptions = {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.COOKIE_SECURE === 'true',
    path: '/',
};

const hits = new Map();
setInterval(() => hits.clear(), 15 * 60 * 1000).unref();
function limit(req, res, next) {
    const n = (hits.get(req.ip) || 0) + 1;
    hits.set(req.ip, n);
    if (n > 10) return res.status(429).json({ error: 'Too many attempts. Try again in 15 minutes.' });
    next();
}

module.exports = (pool) => {
    const router = express.Router();

    async function getUser(req) {
        const token = readToken(req);
        if (!token) return null;
        const { rows } = await pool.query(
            `SELECT u.id, u.email FROM sessions s JOIN users u ON u.id = s.user_id
             WHERE s.token_hash = $1 AND s.expires_at > NOW()`,
            [sha(token)]
        );
        return rows[0] || null;
    }
    async function startSession(res, userId) {
        const token = crypto.randomBytes(32).toString('hex');
        await pool.query('DELETE FROM sessions WHERE expires_at <= NOW()');
        await pool.query('INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ($1, $2, $3)', [
            sha(token), userId, new Date(Date.now() + MAX_AGE),
        ]);
        res.cookie(COOKIE, token, { ...cookieOptions, maxAge: MAX_AGE });
    }
    function credentials(req) {
        const { email, password } = req.body || {};
        return {
            email: typeof email === 'string' ? email.trim().toLowerCase() : '',
            password: typeof password === 'string' ? password : '',
        };
    }

    router.post('/register', limit, wrap(async (req, res) => {
        const { email, password } = credentials(req);
        if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
            return res.status(400).json({ error: 'Enter a valid email address.' });
        if (password.length < 8 || password.length > 128)
            return res.status(400).json({ error: 'Password must be 8 to 128 characters.' });

        const { rows } = await pool.query(
            `INSERT INTO users (email, password_hash) VALUES ($1, $2)
             ON CONFLICT (email) DO NOTHING RETURNING id`,
            [email, await hashPassword(password)]
        );
        if (!rows.length) return res.status(409).json({ error: 'This email already has an account.' });
        await startSession(res, rows[0].id);
        res.status(201).json({ email });
    }));

    router.post('/login', limit, wrap(async (req, res) => {
        const { email, password } = credentials(req);
        const { rows } = await pool.query('SELECT id, password_hash FROM users WHERE email = $1', [email]);
        const ok = rows.length && password.length <= 128 && (await checkPassword(password, rows[0].password_hash));
        if (!ok) return res.status(401).json({ error: 'Wrong email or password.' });
        await startSession(res, rows[0].id);
        res.json({ email });
    }));

    router.post('/logout', wrap(async (req, res) => {
        const token = readToken(req);
        if (token) await pool.query('DELETE FROM sessions WHERE token_hash = $1', [sha(token)]);
        res.clearCookie(COOKIE, cookieOptions);
        res.status(204).end();
    }));

    router.get('/me', wrap(async (req, res) => {
        const user = await getUser(req);
        if (!user) return res.status(401).json({ error: 'Not logged in' });
        res.json(user);
    }));

    const requireAuth = wrap(async (req, res, next) => {
        req.user = await getUser(req);
        if (!req.user) return res.status(401).json({ error: 'Please log in.' });
        next();
    });
    const requirePage = wrap(async (req, res, next) => {
        if (!(await getUser(req))) return res.redirect('/login.html');
        next();
    });

    return { router, requireAuth, requirePage };
};