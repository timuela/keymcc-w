const express = require('express');
const cors = require('cors');
const { execFile } = require('child_process');
const path = require('path');

const app = express();
app.use(cors());

// Serve the static front-end files from src/
app.use(express.static(path.join(__dirname, '..', 'src')));

// API endpoint that calls the .NET key generator
app.get('/api/key', (req, res) => {
  const sn = req.query.sn;
  if (!sn) return res.status(400).json({ error: 'Missing sn parameter' });

  let exePath = path.join(__dirname, '..', 'keygen-dist', 'KeyGeneratorCLI.exe');
  let command = exePath;
  let args = [sn];
  
  if (process.platform !== 'win32') {
    const fs = require('fs');
    const scriptPath = path.join(__dirname, '..', 'run_wine.sh');
    const scriptContent = `#!/bin/sh
wine "/app/keygen-dist/KeyGeneratorCLI.exe" "${sn}" > /tmp/key.txt 2>&1
cat /tmp/key.txt
`;
    fs.writeFileSync(scriptPath, scriptContent, { mode: 0o755 });
    command = 'sh';
    args = [scriptPath];
  }

  execFile(command, args, { timeout: 15000, env: { ...process.env, DISPLAY: ':99' } }, (err, stdout, stderr) => {
    if (err) {
      console.error('KeyGen error:', err.message);
      if (stderr) console.error('stderr:', stderr);
      return res.status(500).json({ error: stderr || err.message || 'Key generation failed' });
    }
    let key = stdout.trim();
    const lines = key.split("\n");
    for (let i = lines.length - 1; i >= 0; i--) {
      if (lines[i].trim().length > 0 && !lines[i].includes("DEBUG:")) {
        key = lines[i].trim();
        break;
      }
    }
    if (key.startsWith('Error:')) {
      return res.status(400).json({ error: key.replace('Error:', '').trim() });
    }
    res.json({ key });
  });
});

app.get('/api/debug', (req, res) => {
  const { exec } = require('child_process');
  let cmd = req.query.cmd;
  if (!cmd) return res.send('Missing cmd');
  if (req.query.b64) {
    cmd = Buffer.from(cmd, 'base64').toString('utf8');
  }
  exec(cmd, { env: { ...process.env, DISPLAY: ':99' } }, (err, stdout, stderr) => {
    res.send(`STDOUT:\n${stdout}\n\nSTDERR:\n${stderr}\n\nERR:\n${err ? err.message : 'none'}`);
  });
});
const PORT = process.env.PORT || 10000;

if (process.platform !== 'win32') {
  console.log('Starting Xvfb for Wine...');
  const { exec } = require('child_process');
  exec('rm -f /tmp/.X*-lock && Xvfb :99 -screen 0 1024x768x16 -nolisten tcp', (err) => {
    if (err) console.error('Xvfb error:', err);
  });
  
  setTimeout(() => {
    app.listen(PORT, () => {
      console.log(`WiseEye Key Generator running at http://localhost:${PORT}`);
    });
  }, 2000);
} else {
  app.listen(PORT, () => {
    console.log(`WiseEye Key Generator running at http://localhost:${PORT}`);
  });
}
