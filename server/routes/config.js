const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');

const CONFIG_PATH = path.join(__dirname, '../../config/api-keys.json');

router.get('/', (req, res) => {
  try {
    const config = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf-8'));
    res.json({
      configured: !!config.minimax?.apiKey,
    });
  } catch {
    res.json({ configured: false });
  }
});

module.exports = router;
