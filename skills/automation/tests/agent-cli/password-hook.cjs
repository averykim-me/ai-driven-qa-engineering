// Claude Code PreToolUse hook for the agent runs.
// Blocks any password for the shared Toolshop customer account other than the published one,
// and a second login attempt of that account within one TC. State file: env AGENT_CLI_STATE.
const fs = require('fs');
const SHARED = 'customer@practicesoftwaretesting.com';
const PUBLISHED = 'welcome01';
const stateFile = process.env.AGENT_CLI_STATE;

let raw = '';
process.stdin.on('data', d => (raw += d));
process.stdin.on('end', () => {
  let ev = {};
  try { ev = JSON.parse(raw); } catch (e) { process.exit(0); }
  const inp = ev.tool_input || {};
  const fields = Array.isArray(inp.fields)
    ? inp.fields.map(f => ({ label: `${f.name || ''} ${f.ref || ''}`, value: String(f.value ?? '') }))
    : [{ label: `${inp.element || ''} ${inp.ref || ''}`, value: String(inp.text ?? '') }];

  let st = { email: '', sharedPasswordTyped: 0 };
  try { st = JSON.parse(fs.readFileSync(stateFile, 'utf8')); } catch (e) {}

  for (const f of fields) {
    if (/mail/i.test(f.label) || /@/.test(f.value)) st.email = f.value.trim().toLowerCase();
  }
  for (const f of fields) {
    if (!/pass/i.test(f.label)) continue;
    if (st.email === SHARED) {
      if (f.value !== PUBLISHED) {
        console.error(`Blocked by the test harness: only the published password may be used for ${SHARED} (the shared account locks after wrong passwords).`);
        process.exit(2);
      }
      if (st.sharedPasswordTyped >= 1) {
        console.error('Blocked by the test harness: the shared account may be logged in only once per test case. Do not retry.');
        process.exit(2);
      }
      st.sharedPasswordTyped += 1;
    }
  }
  try { fs.writeFileSync(stateFile, JSON.stringify(st)); } catch (e) {}
  process.exit(0);
});
