const express = require('express');
const bodyParser = require('body-parser');
const { v4: uuidv4 } = require('uuid');

const app = express();
app.use(bodyParser.json());


const urls = {};
const clicks = {};

function generateShortcode() {
  return uuidv4().slice(0, 6);
}


app.post('/shorturls', (req, res) => {
  const { url, validity = 30, shortcode } = req.body;
  
  if (!url) {
    return res.status(400).json({ error: 'URL is required' });
  }
  
  const code = shortcode || generateShortcode();
  
  if (urls[code]) {
    return res.status(409).json({ error: 'Shortcode already exists' });
  }
  
  const createdAt = new Date();
  const expiry = new Date(createdAt.getTime() + validity * 60000);
  
  urls[code] = { 
    url, 
    createdAt: createdAt.toISOString(), 
    expiry: expiry.toISOString(), 
    clicks: 0 
  };
  
  clicks[code] = [];
  
  res.status(201).json({ 
    shortLink: `http://localhost:3000/${code}`, 
    expiry: expiry.toISOString() 
  });
});


app.get('/:shortcode', (req, res) => {
  const code = req.params.shortcode;
  const entry = urls[code];
  
  if (!entry) {
    return res.status(404).json({ error: 'Not found' });
  }
  
  if (new Date() > new Date(entry.expiry)) {
    return res.status(410).json({ error: 'Link expired' });
  }
  
  entry.clicks++;
  
  clicks[code].push({
    timestamp: new Date().toISOString(),
    referrer: req.get('Referer') || '',
    location: req.ip,
  });
  
  res.redirect(entry.url);
});


app.get('/shorturls/:shortcode', (req, res) => {
  const code = req.params.shortcode;
  const entry = urls[code];
  
  if (!entry) {
    return res.status(404).json({ error: 'Not found' });
  }
  
  res.json({
    totalClicks: entry.clicks,
    url: entry.url,
    createdAt: entry.createdAt,
    expiry: entry.expiry,
    clicks: clicks[code],
  });
});


app.put('/shorturls/:shortcode', (req, res) => {
  const code = req.params.shortcode;
  const { url, expiry } = req.body;
  const entry = urls[code];
  
  if (!entry) {
    return res.status(404).json({ error: 'Not found' });
  }
  
  if (url) entry.url = url;
  if (expiry) entry.expiry = expiry;
  
  res.json({ success: true, entry });
});


app.delete('/shorturls/:shortcode', (req, res) => {
  const code = req.params.shortcode;
  
  if (!urls[code]) {
    return res.status(404).json({ error: 'Not found' });
  }
  
  delete urls[code];
  delete clicks[code];
  
  res.json({ success: true });
});

app.listen(3000, () => {
  console.log('Server running on port 3000');
});