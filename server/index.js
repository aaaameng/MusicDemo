const express = require('express');
const cors = require('cors');
const path = require('path');
const musicRouter = require('./routes/music');
const chatRouter = require('./routes/chat');
const configRouter = require('./routes/config');

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

app.use('/api/music', musicRouter);
app.use('/api/chat', chatRouter);
app.use('/api/config', configRouter);

app.listen(PORT, () => {
  console.log(`Claudio server running on http://localhost:${PORT}`);
});
