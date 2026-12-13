import fs from 'fs';
import path from 'path';
import type { FullConfig, Reporter, TestCase, TestResult } from '@playwright/test/reporter';

/**
 * Records results per TC number.
 *  - Test titles must start with a TC number such as `SD-7: …` (1:1 with the CSVs in output/testcases).
 *  - results/<suite>.json : status, attempts, duration and leading error lines per TC × project (account · version · implementation)
 *  - ../results/<suite>_result_matrix.md : human-readable table
 *  - Agent runs (tests/agent) attach an `agent` annotation: verdict, turns, tokens and cost estimate are recorded too,
 *    and a run the agent could not finish is shown as BLOCKED instead of FAIL.
 * Differences between projects are the measurements: "defect detection (normal vs buggy)" and "resilience (implementation A vs B)".
 */
type Agent = {
  verdict: string;
  reason: string;
  otherObservations: string[];
  model: string;
  turns: number;
  toolCalls: number;
  tokens: { input: number; output: number; cacheRead: number; cacheWrite: number };
  estimatedCostUsd: number | null;
};
type Row = { status: string; attempts: number; durationMs: number; error?: string; agent?: Agent };

const LABEL: Record<string, string> = { passed: 'PASS', failed: 'FAIL', timedOut: 'FAIL', interrupted: 'N/T', skipped: 'N/T' };

export default class TcResultReporter implements Reporter {
  private suite = 'suite';
  private projects: string[] = [];
  private titles = new Map<string, string>();
  private rows = new Map<string, Map<string, Row>>();

  constructor(options: { suite?: string } = {}) {
    if (options.suite) this.suite = options.suite;
  }

  onBegin(config: FullConfig) {
    this.projects = config.projects.map(p => p.name);
  }

  onTestEnd(test: TestCase, result: TestResult) {
    const m = test.title.match(/^([A-Z]{2,4}-\d+):\s*(.*)$/);
    if (!m) return;
    const id = m[1];
    const title = m[2].replace(/\s*@\w+/g, '');
    const project = test.parent.project()?.name ?? 'default';
    this.titles.set(id, title);
    if (!this.rows.has(id)) this.rows.set(id, new Map());
    // With retries, onTestEnd fires for every attempt — the last attempt is the final result.
    const flaky = result.status === 'passed' && result.retry > 0;
    const annotation = [...result.annotations, ...test.annotations].find(a => a.type === 'agent');
    const agent: Agent | undefined = annotation?.description ? JSON.parse(annotation.description) : undefined;
    this.rows.get(id)!.set(project, {
      status: agent?.verdict === 'BLOCKED' ? 'BLOCKED' : flaky ? 'PASS(retry)' : LABEL[result.status] ?? result.status,
      agent,
      attempts: result.retry + 1,
      durationMs: result.duration,
      // Keep only the first few lines of the error (what · expected · actual), joined into one line.
      error: result.error?.message
        ?.replace(/\u001b\[[0-9;]*m/g, '')
        .split('\n')
        .map(line => line.trim())
        .filter(line => line && !/^(Call log:|Timeout:|- )/.test(line))
        .slice(0, 4)
        .join(' / ')
        .slice(0, 300),
    });
  }

  onEnd() {
    // Nothing ran (e.g. --list): keep the previous result files.
    if (!this.rows.size) return;
    const ids = [...this.rows.keys()].sort((a, b) => Number(a.split('-')[1]) - Number(b.split('-')[1]));
    const projects = this.projects.filter(p => ids.some(id => this.rows.get(id)!.has(p)));
    const json = {
      suite: this.suite,
      generatedAt: new Date().toISOString(),
      projects,
      results: ids.map(id => ({ id, title: this.titles.get(id), ...Object.fromEntries(this.rows.get(id)!) })),
    };
    const outDir = path.resolve(__dirname, '..', 'results');
    fs.mkdirSync(outDir, { recursive: true });
    fs.writeFileSync(path.join(outDir, `${this.suite}.json`), JSON.stringify(json, null, 2));

    const cell = (id: string, p: string) => this.rows.get(id)!.get(p)?.status ?? '-';
    const count = (p: string, s: string) => ids.filter(id => cell(id, p).startsWith(s)).length;
    const fails = ids.flatMap(id =>
      projects.filter(p => cell(id, p) === 'FAIL').map(p => `- **${id} · ${p}**: ${this.rows.get(id)!.get(p)!.error ?? '(no error message)'}`),
    );
    const blocked = ids.some(id => projects.some(p => cell(id, p) === 'BLOCKED'));
    const agents = (p: string) => ids.map(id => this.rows.get(id)!.get(p)?.agent).filter((a): a is Agent => !!a);
    const sum = (p: string, pick: (a: Agent) => number) => agents(p).reduce((total, a) => total + pick(a), 0);
    const isAgentRun = projects.some(p => agents(p).length > 0);
    const blocks = ids.flatMap(id =>
      projects.filter(p => cell(id, p) === 'BLOCKED').map(p => `- **${id} · ${p}**: ${this.rows.get(id)!.get(p)!.agent?.reason ?? ''}`),
    );
    const observations = ids.flatMap(id =>
      projects.flatMap(p => (this.rows.get(id)!.get(p)?.agent?.otherObservations ?? []).map(text => `- **${id} · ${p}**: ${text}`)),
    );
    const agentSection = !isAgentRun
      ? []
      : [
          '## Agent run',
          '',
          `- Model: ${agents(projects[0])[0]?.model ?? '-'}`,
          '- Cost is an estimate from list prices (cache writes counted at 1.25x input).',
          '',
          '| Project | TCs | Turns | Tool calls | Input tokens | Cache read | Output tokens | Est. cost (USD) | Duration (s) |',
          '|---|---:|---:|---:|---:|---:|---:|---:|---:|',
          ...projects.map(p => {
            const cost = agents(p).some(a => a.estimatedCostUsd === null) ? '-' : sum(p, a => a.estimatedCostUsd ?? 0).toFixed(2);
            const seconds = Math.round(ids.reduce((total, id) => total + (this.rows.get(id)!.get(p)?.agent ? this.rows.get(id)!.get(p)!.durationMs : 0), 0) / 1000);
            return `| ${p} | ${agents(p).length} | ${sum(p, a => a.turns)} | ${sum(p, a => a.toolCalls)} | ${sum(p, a => a.tokens.input + a.tokens.cacheWrite)} | ${sum(p, a => a.tokens.cacheRead)} | ${sum(p, a => a.tokens.output)} | ${cost} | ${seconds} |`;
          }),
          '',
          '## BLOCKED details',
          '',
          ...(blocks.length ? blocks : ['None']),
          '',
          '## Other observations reported by the agent (outside the TC, not scored)',
          '',
          ...(observations.length ? observations : ['None']),
          '',
        ];
    const lines = [
      `# ${this.suite} result matrix`,
      '',
      `- Generated: ${json.generatedAt}`,
      '- Auto-generated by `reporters/tc-result-reporter.ts`. Do not edit by hand.',
      '',
      `| TC | Title | ${projects.join(' | ')} |`,
      `|---|---|${projects.map(() => ':-:').join('|')}|`,
      ...ids.map(id => `| ${id} | ${this.titles.get(id)} | ${projects.map(p => cell(id, p)).join(' | ')} |`),
      `| | **PASS / FAIL / N/T${blocked ? ' / BLOCKED' : ''}** | ${projects.map(p => `${count(p, 'PASS')} / ${count(p, 'FAIL')} / ${count(p, 'N/T')}${blocked ? ` / ${count(p, 'BLOCKED')}` : ''}`).join(' | ')} |`,
      '',
      '## FAIL details',
      '',
      ...(fails.length ? fails : ['None']),
      '',
      ...agentSection,
    ];
    const mdDir = path.resolve(__dirname, '..', '..', 'results');
    fs.mkdirSync(mdDir, { recursive: true });
    fs.writeFileSync(path.join(mdDir, `${this.suite}_result_matrix.md`), lines.join('\n'));
  }
}
