/* ============================================================
   server.js — DaVnz Backend
   Student: Vincent Martin Torres Canillas | 24-1433
   2nd Year BSIT | 2nd Sem AY 2025-2026 | QCU
   ============================================================ */

require('dotenv').config();
const express = require('express');
const cors    = require('cors');
const fetch   = require('node-fetch');

const app  = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

/* Health check */
app.get('/', (req, res) => {
  res.json({ status: 'ok', message: 'DaVnz Backend is running! — 24-1433 Canillas' });
});

/* Execute Java via JDoodle */
app.post('/execute', async (req, res) => {
  const { script, stdin } = req.body;

  if (!script) {
    return res.status(400).json({ error: 'No code provided.' });
  }

  const clientId     = process.env.JDOODLE_CLIENT_ID;
  const clientSecret = process.env.JDOODLE_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    return res.status(500).json({ error: 'Server is missing API credentials.' });
  }

  try {
    const response = await fetch('https://api.jdoodle.com/v1/execute', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        clientId,
        clientSecret,
        script,
        stdin:        stdin || '',
        language:     'java',
        versionIndex: '4'
      })
    });

    const data = await response.json();

    /* JDoodle puts compile/runtime errors in output too */
    const isError = data.statusCode !== 200 ||
                    (data.output && (
                      data.output.includes('error:') ||
                      data.output.includes('Exception')
                    ));

    return res.json({
      output:   data.output   || '(No output)',
      cpuTime:  data.cpuTime  || '?',
      exitCode: isError ? 1 : 0
    });

  } catch (err) {
    return res.status(503).json({
      error: 'Could not reach JDoodle: ' + err.message
    });
  }
});

app.listen(PORT, () => {
  console.log(`✅ DaVnz Backend running on port ${PORT}`);
});
