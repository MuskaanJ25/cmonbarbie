import axios from 'axios';
import { Buffer } from 'buffer';

const PROJECT_ID = process.env.PIPEDREAM_PROJECT_ID || 'proj_p2sgmPr';
const EXTERNAL_USER_ID = process.env.PIPEDREAM_EXTERNAL_USER_ID || 'ed14a53e-a445-4b22-b4a2-c5d82084689e';
const ACCOUNT_IDS = {
  slack: process.env.PIPEDREAM_ACCOUNT_ID_SLACK || 'apn_mnhX4ry',
};
const CLIENT_ID = process.env.PIPEDREAM_CLIENT_ID || 'MlFbKq_CYKg4ltMA8Wgu-o4GR1G3DqUWp1L1VXs0sjA';
const CLIENT_SECRET = process.env.PIPEDREAM_CLIENT_SECRET || 'nWLf3e3v-oDhhACZBf9EhrH9YRQ-ttssIfYUb5VDdjg';

let _token = null;
let _tokenExpiry = 0;
let _resolvedAccounts = null;

async function _getToken() {
  if (_token && Date.now() < _tokenExpiry) return _token;
  if (!CLIENT_ID || !CLIENT_SECRET) {
    throw new Error('Missing Pipedream OAuth credentials in environment');
  }
  const r = await axios.post('https://api.pipedream.com/v1/oauth/token', {
    grant_type: 'client_credentials',
    client_id: CLIENT_ID,
    client_secret: CLIENT_SECRET,
  });
  _token = r.data.access_token;
  _tokenExpiry = Date.now() + 3300 * 1000;
  return _token;
}

async function _getResolvedAccounts() {
  if (_resolvedAccounts) return _resolvedAccounts;
  const token = await _getToken();
  const response = await axios.get(`https://api.pipedream.com/v1/connect/${PROJECT_ID}/accounts`, {
    headers: { Authorization: `Bearer ${token}`, 'x-pd-environment': 'development' },
  });
  const accounts = Array.isArray(response?.data?.data) ? response.data.data : [];
  const map = new Map();

  for (const account of accounts) {
    const slug = account?.app?.name_slug;
    if (!slug || map.has(slug)) continue;
    map.set(slug, {
      id: account?.id,
      externalId: account?.external_id ? String(account.external_id) : EXTERNAL_USER_ID,
    });
  }

  _resolvedAccounts = map;
  return map;
}

export async function proxy(appSlug, targetUrl, params = {}) {
  const token = await _getToken();
  const resolvedAccounts = await _getResolvedAccounts();
  const resolved = resolvedAccounts.get(appSlug);
  const accountId = resolved?.id || ACCOUNT_IDS[appSlug];
  const externalUserId = resolved?.externalId || EXTERNAL_USER_ID;
  if (!accountId) {
    throw new Error(`App '${appSlug}' not connected. Connected: ${Object.keys(ACCOUNT_IDS).join(', ')}`);
  }
  if (!PROJECT_ID || !EXTERNAL_USER_ID) {
    throw new Error('Missing Pipedream project metadata in environment');
  }
  const url64 = Buffer.from(targetUrl).toString('base64');
  try {
    const resp = await axios.get(
      `https://api.pipedream.com/v1/connect/${PROJECT_ID}/proxy/${url64}`,
      {
        headers: { Authorization: `Bearer ${token}`, 'x-pd-environment': 'development' },
        params: { external_user_id: externalUserId, account_id: accountId, ...params },
      }
    );
    return resp.data;
  } catch (error) {
    const detail = error?.response?.data ? JSON.stringify(error.response.data) : error?.message;
    throw new Error(`Pipedream proxy failed: ${detail}`);
  }
}

export const slack = {
  async getChannels(limit = 100) {
    const data = await proxy('slack', `https://slack.com/api/conversations.list?limit=${limit}&types=public_channel,private_channel`);
    return data.channels || [];
  },
  async getMessages(channelId, limit = 20) {
    const data = await proxy('slack', `https://slack.com/api/conversations.history?channel=${encodeURIComponent(channelId)}&limit=${limit}`);
    return data.messages || [];
  },
  async postMessage(channel, text) {
    return proxy('slack', `https://slack.com/api/chat.postMessage?channel=${encodeURIComponent(channel)}&text=${encodeURIComponent(text)}`);
  },
  async getUserInfo(userId) {
    const data = await proxy('slack', `https://slack.com/api/users.info?user=${encodeURIComponent(userId)}`);
    return data.user;
  },
};

export default { proxy, slack };
