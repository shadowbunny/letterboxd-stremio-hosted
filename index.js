// This is the HOSTED version — deploy this to Render.com
// It reads the catalog from GitHub Gist and serves it to Stremio
const express = require('express');
const cors = require('cors');
const axios = require('axios');

const app = express();
app.use(cors());

const GITHUB_TOKEN = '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';
const GIST_ID      = '8c2ad3d570131da6033cc30de748b928';
const PORT         = process.env.PORT || 7001;

const manifest = {
  id: 'community.letterboxd.watchlist.hosted',
  version: '1.0.0',
  name: 'Letterboxd Watchlist',
  description: "Shows giovannisisland's Letterboxd watchlist as a Stremio catalog.",
  logo: 'https://a.ltrbxd.com/logos/letterboxd-mac-icon.png',
  resources: ['catalog'],
  types: ['movie', 'series'],
  catalogs: [
    { id: 'lb-watchlist-movies', type: 'movie',  name: 'Letterboxd Watchlist' },
    { id: 'lb-watchlist-series', type: 'series', name: 'Letterboxd Watchlist' },
  ],
  idPrefixes: ['tt'],
  behaviorHints: { configurable: false },
};

app.get('/manifest.json', (req, res) => res.json(manifest));

app.get('/catalog/:type/:id.json', async (req, res) => {
  const { type } = req.params;
  try {
    const resp = await axios.get(`https://api.github.com/gists/${GIST_ID}`, {
      headers: { Authorization: `token ${GITHUB_TOKEN}`, 'User-Agent': 'letterboxd-stremio-addon' }
    });
    const metas = JSON.parse(resp.data.files['catalog.json'].content);
    const filtered = metas.filter(m => m.type === type);
    res.json({ metas: filtered });
  } catch (e) {
    console.error('Error reading Gist:', e.message);
    res.status(500).json({ metas: [] });
  }
});

app.listen(PORT, function() {
  console.log('Hosted addon running on port', PORT);
});
