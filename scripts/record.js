// upload-logger: adds one row to the table at the bottom of README.md for every push.
// Columns: Last updated (Taiwan time) | GitHub ID (who pushed) | Summary (the commit titles).
// Pushes to any branch are recorded, but the README is only written on the default branch,
// so work branches never get extra commits from this bot.

const START = '<!-- upload-logger:start -->';
const END = '<!-- upload-logger:end -->';
const HEADER = '| Last updated | GitHub&nbsp;ID | Summary |\n| --- | :---: | --- |';
const TAG = '[upload-logger]';
// This tool was called upload-recorder before. Tables and bot commits from that time still count.
const OLD_TAG = '[upload-recorder]';
const OLD_MARKERS = /^<!-- upload-recorder:(start|end) -->(?=[ \t]*\r?$)/gm;
const isBotRecord = c => [TAG, OLD_TAG].some(tag => String(c.message || '').includes(tag));
// Rows that no longer fit in the README move to this file, next to the README.
const HISTORY = 'UPLOAD_HISTORY.md';
const OLDER = `Older records: [${HISTORY}](${HISTORY})`;

/** "2026-12-23<br>14:05&nbsp;(UTC+8)" in the given time zone: the date, then the time on a second line. */
function formatTime(date, timeZone = 'Asia/Taipei', label = 'UTC+8') {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat('en-GB', {
      timeZone, year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
    }).formatToParts(date).map(x => [x.type, x.value]));
  return `${p.year}-${p.month}-${p.day}<br>${p.hour}:${p.minute}&nbsp;(${label})`;
}

/** Text that is safe inside one Markdown table cell. */
function cell(text, max = 300) {
  let t = String(text || '').replace(/\r?\n+/g, ' ').replace(/</g, '&lt;').replace(/\|/g, '\\|').replace(/\s+/g, ' ').trim();
  if (t.length > max) t = t.slice(0, max - 1).trimEnd() + '…';
  return t;
}

const AUTO_MERGE = /^Merge (branch|remote-tracking branch|commit) /;
const firstLine = c => String(c.message || '').split('\n')[0].trim();

/** Names of the branches that were merged in, from git's own merge messages: "Merge branch 'x'" or
 *  "Merge remote-tracking branch 'origin/x'". Merging the default branch into itself is only a pull. */
function mergedBranches(commits, defaultBranch) {
  const names = commits.map(firstLine).map(t => {
    const m = t.match(/^Merge (remote-tracking )?branch '([^']+)'/);
    return m && (m[1] ? m[2].replace(/^[^/]+\//, '') : m[2]);
  });
  return [...new Set(names)].filter(n => n && n !== defaultBranch);
}

/** The commit titles of this push, without automatic merge messages and bot records.
 *  A merged pull request is one line ("Merged PR #5: title"): its commits were recorded when they
 *  were pushed to their branch. A branch merged on someone's own computer is one line as well
 *  ("Merged branch feature/search"). Commits by other people that came in with a merge are left out too. */
function summarize(commits, branch, defaultBranch, pusher) {
  const titles = [];
  let list = (commits || []).filter(c => !isBotRecord(c));
  const isPrMerge = c => /^Merge pull request #\d+/.test(String(c.message || ''));
  // Only the newest commit tells whether this push is a PR merge. Older PR merges in the list just
  // came along (for example when main was merged into a work branch) and were recorded before.
  const head = list[list.length - 1];
  const prMerge = head && isPrMerge(head) && head.distinct !== false;
  if (prMerge) list = [head];
  else list = list.filter(c => !isPrMerge(c));
  // GitHub marks commits that were pushed before (to any branch) with distinct: false.
  // They have their own row already.
  const known = list.filter(c => c.distinct === false);
  list = list.filter(c => c.distinct !== false);
  const merged = branch === defaultBranch && known.length > 0 ? mergedBranches(list, defaultBranch) : [];
  if (pusher && !prMerge) {
    const mine = list.filter(c => [c.author && c.author.username, c.committer && c.committer.username].includes(pusher));
    if (mine.length > 0) list = mine;
  }
  for (const c of list) {
    const msg = String(c.message || '');
    const [first, ...rest] = msg.split('\n');
    const pr = first.match(/^Merge pull request #(\d+)/);
    if (pr) {
      const title = rest.join(' ').trim();
      titles.push(title ? `Merged PR #${pr[1]}: ${title}` : `Merged PR #${pr[1]}`);
      continue;
    }
    // "Squash and merge" on the website: one commit by GitHub itself, titled "title (#5)".
    const squash = first.match(/^(.+) \(#(\d+)\)$/);
    if (squash && c === head && c.committer && c.committer.username === 'web-flow') {
      titles.push(`Merged PR #${squash[2]}: ${squash[1]}`);
      continue;
    }
    if (AUTO_MERGE.test(first)) continue;
    if (first.trim()) titles.push(first.trim());
  }
  titles.push(...merged.map(b => `Merged branch ${b}`));
  // A merge without its own commit (fast-forward) does not tell the branch name: show what came in.
  if (titles.length === 0 && branch === defaultBranch) {
    const old = known.map(firstLine).filter(t => t && !AUTO_MERGE.test(t));
    if (old.length > 0) titles.push(`Merged: ${old.join('; ')}`);
  }
  if (titles.length === 0) return null;
  const prefix = branch && branch !== defaultBranch ? `[${branch}] ` : '';
  return cell(prefix + titles.join('; '));
}

/** Where the table goes: [after START, before END], or null. The markers only count when they are
 *  alone on a line, so a README may also mention them in its text. */
function findTable(text) {
  const start = [...text.matchAll(new RegExp(`^${START}[ \\t]*\\r?$`, 'gm'))].pop();
  if (!start) return null;
  const a = start.index + START.length;
  const end = text.slice(a).match(new RegExp(`^${END}[ \\t]*\\r?$`, 'm'));
  return end ? [a, a + end.index] : null;
}

/** The record rows in a piece of text, without the table header. */
function readRows(text) {
  return text.split(/\r?\n/)
    .filter(l => l.startsWith('| ') && !l.startsWith('| Last updated') && !/^\| :?---/.test(l))
    // Rows from the first version had the date and time on one line.
    .map(l => l.replace(/^\| (\d{4}-\d\d-\d\d) (\d\d:\d\d) \(/, '| $1<br>$2&nbsp;('));
}

/** README text with the new row on top of the table, and the rows that no longer fit (newest first). */
function addRow(readme, row, maxRows) {
  let text = (readme || '').replace(OLD_MARKERS, '<!-- upload-logger:$1 -->');
  const limit = Math.max(1, maxRows);
  if (!findTable(text)) {
    text = text.replace(/\s*$/, '') + `\n\n## Latest ${limit} upload records\n\n${START}\n${END}\n`;
  }
  const [a, b] = findTable(text);
  const rows = [row, ...readRows(text.slice(a, b))];
  const removed = rows.slice(limit);
  const link = removed.length > 0 || text.slice(a, b).includes(OLDER) ? `\n${OLDER}\n` : '';
  return {
    text: text.slice(0, a) + '\n' + HEADER + '\n' + rows.slice(0, limit).join('\n') + '\n' + link + text.slice(b),
    removed,
  };
}

/** History file text with the rows that were removed from the README on top. Nothing is ever dropped here. */
function addHistory(history, removed) {
  let text = (history || '# Older upload records\n\nRecords that no longer fit in the README, newest first.\n')
    .replace(OLD_MARKERS, '<!-- upload-logger:$1 -->');
  if (!findTable(text)) text = text.replace(/\s*$/, '') + `\n\n${START}\n${END}\n`;
  const [a, b] = findTable(text);
  const rows = [...removed, ...readRows(text.slice(a, b))];
  return text.slice(0, a) + '\n' + HEADER + '\n' + rows.join('\n') + '\n' + text.slice(b);
}

async function record({ github, context, core, options = {} }) {
  const p = context.payload;
  const maxRows = parseInt(options.maxRows || '50', 10);
  const readmePath = options.readmePath || 'README.md';
  const timeZone = options.timeZone || 'Asia/Taipei';
  const tzLabel = options.timeZoneLabel || 'UTC+8';

  if (p.deleted) { core.info('Branch deleted: nothing to record.'); return; }
  const pusher = (p.pusher && p.pusher.name) || context.actor;
  if (/\[bot\]$/.test(pusher) || pusher === 'github-actions') { core.info('Push by a bot: skipped.'); return; }

  const branch = String(p.ref || '').replace(/^refs\/heads\//, '');
  const defaultBranch = (p.repository && p.repository.default_branch) || 'main';
  const summary = summarize(p.commits, branch, defaultBranch, pusher);
  if (!summary) { core.info('Only merge or bot commits: skipped.'); return; }

  const row = `| ${formatTime(new Date(), timeZone, tzLabel)} | [${cell(pusher)}](https://github.com/${encodeURIComponent(pusher)}) | ${summary} |`;
  const { owner, repo } = context.repo;

  const historyPath = readmePath.replace(/[^/]*$/, HISTORY);
  const readFile = async (path, ref) => {
    try {
      const { data } = await github.rest.repos.getContent({ owner, repo, path, ref });
      // Files over 1 MB come without their content.
      const content = data.content || data.size === 0 ? data.content
        : (await github.rest.git.getBlob({ owner, repo, file_sha: data.sha })).data.content;
      return Buffer.from(content, 'base64').toString('utf8');
    } catch (e) {
      if (e.status !== 404) throw e;
      return '';   // no such file yet: make one
    }
  };

  // The README and the history file change in one commit, so a row can never be in neither of them.
  // Someone else may write at the same moment: read, change, write, and retry on a conflict.
  for (let attempt = 1; attempt <= 10; attempt++) {
    try {
      const ref = `heads/${defaultBranch}`;
      const head = (await github.rest.git.getRef({ owner, repo, ref })).data.object.sha;
      const { text, removed } = addRow(await readFile(readmePath, head), row, maxRows);
      const files = { [readmePath]: text };
      if (removed.length > 0) files[historyPath] = addHistory(await readFile(historyPath, head), removed);

      const base = (await github.rest.git.getCommit({ owner, repo, commit_sha: head })).data.tree.sha;
      const tree = await github.rest.git.createTree({
        owner, repo, base_tree: base,
        tree: Object.entries(files).map(([path, content]) => ({ path, mode: '100644', type: 'blob', content })),
      });
      const commit = await github.rest.git.createCommit({
        owner, repo, tree: tree.data.sha, parents: [head],
        message: `docs: upload record by ${pusher} ${TAG} [skip ci]`,
      });
      // force: false makes GitHub refuse this when the branch has moved on in the meantime.
      await github.rest.git.updateRef({ owner, repo, ref, sha: commit.data.sha, force: false });
      core.info(`Recorded: ${row}`);
      if (removed.length > 0) core.info(`Moved ${removed.length} older record(s) to ${historyPath}`);
      return;
    } catch (e) {
      if ((e.status === 409 || e.status === 422) && attempt < 10) {
        await new Promise(r => setTimeout(r, 1000 * attempt + Math.random() * 1000));
        continue;
      }
      throw e;
    }
  }
}

module.exports = record;
module.exports.formatTime = formatTime;
module.exports.summarize = summarize;
module.exports.addRow = addRow;
module.exports.addHistory = addHistory;
module.exports.cell = cell;
