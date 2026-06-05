document.getElementById('gen').addEventListener('click', async () => {
  const sn = document.getElementById('sn').value.trim();
  const resultEl = document.getElementById('result');
  if (!sn) return (resultEl.textContent = '❌ Provide a serial number');

  resultEl.textContent = '⏳ Generating...';
  try {
    const resp = await fetch(`/api/key?sn=${encodeURIComponent(sn)}`);
    const data = await resp.json();
    resultEl.textContent = resp.ok ? `🔑 ${data.key}` : `❌ ${data.error}`;
  } catch (e) {
    resultEl.textContent = '❌ Server unreachable';
  }
});
