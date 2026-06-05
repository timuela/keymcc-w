const snInput = document.getElementById('sn');
const genBtn = document.getElementById('gen');
const resultContainer = document.getElementById('result-container');
const resultEl = document.getElementById('result');
const terminalWrapper = document.getElementById('terminal-wrapper');
const terminalContent = document.getElementById('terminal-content');
const terminalBody = document.getElementById('terminal-body');

const FAKE_LOGS = [
  "> Booting Wine environment in /wine prefix...",
  "> Connecting to Xvfb virtual display :99...",
  "> Registering ActiveX control: zkemkeeper.dll...",
  "> Loading dependencies: commpro.dll, plcommpro.dll...",
  "> Initializing WiseEyeExtDevice.wseClass COM interface...",
  "> Parsing Serial Number: {SN}",
  "> Reversing SN and computing base checksum s1...",
  "> Passing execution to COM interface...",
  "> Awaiting DLL response..."
];

let logInterval;

function appendLog(text, className = '') {
  const div = document.createElement('div');
  div.className = `log-line ${className}`;
  div.textContent = text;
  terminalContent.appendChild(div);
  terminalBody.scrollTop = terminalBody.scrollHeight;
}

async function simulateLogs(sn) {
  terminalContent.innerHTML = '';
  terminalWrapper.classList.remove('hidden');
  resultContainer.classList.add('hidden');
  
  let i = 0;
  return new Promise((resolve) => {
    logInterval = setInterval(() => {
      if (i < FAKE_LOGS.length) {
        let msg = FAKE_LOGS[i].replace('{SN}', sn);
        appendLog(msg);
        i++;
      } else {
        clearInterval(logInterval);
        resolve();
      }
    }, 400 + Math.random() * 400); // Random delay between 400-800ms
  });
}

genBtn.addEventListener('click', async () => {
  const sn = snInput.value.trim();
  if (!sn) {
    resultContainer.classList.remove('hidden');
    resultEl.textContent = '❌ Provide a serial number';
    return;
  }

  // Start log simulation
  genBtn.disabled = true;
  snInput.disabled = true;
  
  const simulationPromise = simulateLogs(sn);

  try {
    const resp = await fetch(`/api/key?sn=${encodeURIComponent(sn)}`);
    const data = await resp.json();
    
    // We want the logs to finish even if the network is fast, for the aesthetic
    await simulationPromise; 
    
    if (resp.ok) {
      appendLog(`> SUCCESS: Key generated -> ${data.key}`, 'success');
      resultEl.textContent = `🔑 ${data.key}`;
    } else {
      appendLog(`> ERROR: ${data.error}`, 'error');
      resultEl.textContent = `❌ ${data.error}`;
    }
  } catch (e) {
    clearInterval(logInterval);
    appendLog('> ERROR: Server unreachable', 'error');
    resultEl.textContent = '❌ Server unreachable';
  } finally {
    resultContainer.classList.remove('hidden');
    genBtn.disabled = false;
    snInput.disabled = false;
  }
});

