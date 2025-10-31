import express from 'express';
import axios from 'axios';
import User from '../models/User.js';
import { encryptToken } from '../utils/crypto.js';
import { CONFIG } from '../config.js';

const router = express.Router();

router.get('/github', (req, res) => {
  const clientId = CONFIG.GITHUB_CLIENT_ID;
  const redirectUri = `${CONFIG.SERVER_URL}/auth/github/callback`;
  const scope = 'repo workflow';
  const url = `https://github.com/login/oauth/authorize?client_id=${encodeURIComponent(
    clientId
  )}&scope=${encodeURIComponent(scope)}&redirect_uri=${encodeURIComponent(redirectUri)}`;
  res.redirect(url);
});

router.get('/github/callback', async (req, res) => {
  try {
    const { code } = req.query;
    if (!code) return res.status(400).json({ error: 'Missing code' });

    // Use URL-encoded form per GitHub docs for maximum compatibility
    const params = new URLSearchParams();
    params.append('client_id', CONFIG.GITHUB_CLIENT_ID || '');
    params.append('client_secret', CONFIG.GITHUB_CLIENT_SECRET || '');
    params.append('code', String(code));
    params.append('redirect_uri', `${CONFIG.SERVER_URL}/auth/github/callback`);

    const tokenResp = await axios.post(
      'https://github.com/login/oauth/access_token',
      params.toString(),
      { headers: { Accept: 'application/json', 'Content-Type': 'application/x-www-form-urlencoded' } }
    );

    const accessToken = tokenResp.data.access_token;
    const scopeStr = tokenResp.data.scope || '';
    if (!accessToken) return res.status(400).json({ error: 'No access token' });

    // fetch user info
    const userResp = await axios.get('https://api.github.com/user', {
      headers: { Authorization: `Bearer ${accessToken}`, 'User-Agent': 'mediator-app' },
    });

    const gh = userResp.data;
    const encryptedGithubToken = encryptToken(accessToken);

    const user = await User.findOneAndUpdate(
      { githubId: String(gh.id) },
      {
        username: gh.login,
        githubId: String(gh.id),
        encryptedGithubToken,
        tokenMeta: { scopes: scopeStr.split(',').filter(Boolean), obtainedAt: new Date() },
      },
      { new: true, upsert: true }
    );

    const redirectUrl = `${CONFIG.FRONTEND_URL}/connected?userId=${user._id}`;
    res.redirect(redirectUrl);
  } catch (err) {
    const detail = err?.response?.data || err?.message || err;
    console.error('OAuth callback error', detail);
    // Surface more actionable info while still keeping a simple JSON shape
    res.status(500).json({ error: 'OAuth failed', detail });
  }
});

export default router;

// ---- DYNAMIC OAUTH (new, preserves existing routes) ----
// GET /auth/github-dynamic -> redirect to GitHub using env CLIENT_ID and callback
router.get('/github-dynamic', (req, res) => {
  const clientId = CONFIG.GITHUB_CLIENT_ID;
  if (!clientId) return res.status(500).json({ error: 'Missing CLIENT_ID in server config' });
  const redirectUri = `${CONFIG.SERVER_URL}/auth/github-dynamic/callback`;
  // minimal scopes per request; users can grant repo,user,workflow
  const scope = 'repo user workflow';
  const url = `https://github.com/login/oauth/authorize?client_id=${encodeURIComponent(
    clientId
  )}&scope=${encodeURIComponent(scope)}&redirect_uri=${encodeURIComponent(redirectUri)}`;
  res.redirect(url);
});

// GET /auth/github-dynamic/callback?code=...
router.get('/github-dynamic/callback', async (req, res) => {
  try {
    const { code } = req.query;
    if (!code) return res.status(400).json({ error: 'Missing code' });

    const params = new URLSearchParams();
    params.append('client_id', CONFIG.GITHUB_CLIENT_ID || '');
    params.append('client_secret', CONFIG.GITHUB_CLIENT_SECRET || '');
    params.append('code', String(code));
    params.append('redirect_uri', `${CONFIG.SERVER_URL}/auth/github-dynamic/callback`);

    const tokenResp = await axios.post(
      'https://github.com/login/oauth/access_token',
      params.toString(),
      { headers: { Accept: 'application/json', 'Content-Type': 'application/x-www-form-urlencoded' } }
    );

    const accessToken = tokenResp.data.access_token;
    const scopeStr = tokenResp.data.scope || '';
    if (!accessToken) return res.status(400).json({ error: 'No access token' });

    const userResp = await axios.get('https://api.github.com/user', {
      headers: { Authorization: `Bearer ${accessToken}`, 'User-Agent': 'mediator-app' },
    });

    const gh = userResp.data;
    const encryptedGithubToken = encryptToken(accessToken);

    const user = await User.findOneAndUpdate(
      { githubId: String(gh.id) },
      {
        username: gh.login,
        githubId: String(gh.id),
        encryptedGithubToken,
        tokenMeta: { scopes: scopeStr.split(',').filter(Boolean), obtainedAt: new Date() },
      },
      { new: true, upsert: true }
    );

    const redirectUrl = `${CONFIG.FRONTEND_URL}/connected?userId=${user._id}`;
    res.redirect(redirectUrl);
  } catch (err) {
    const detail = err?.response?.data || err?.message || err;
    console.error('Dynamic OAuth callback error', detail);
    res.status(500).json({ error: 'OAuth failed', detail });
  }
});


