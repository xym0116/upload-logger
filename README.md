# upload-recorder

Every time someone pushes, this tool adds a row to a table at the bottom of the README, showing **when it happened, who pushed, and what they uploaded**.

It is made for projects that several people work on together, such as group assignments: open the README and you can see everyone's uploads. It runs on GitHub Actions, so there is nothing to install. Each project only needs one extra file.

## Example

> ⚠️ This is made-up sample data, **not real records**. The real records are at the [bottom of this page](#upload-records).

| Last updated | GitHub&nbsp;ID | Summary |
| --- | :---: | --- |
| 2026-12-23<br>14:05&nbsp;(UTC+8) | Member B | Add login page; Fix typo |
| 2026-12-23<br>13:40&nbsp;(UTC+8) | Member A | [feature/search] Add search box |
| 2026-12-23<br>12:10&nbsp;(UTC+8) | Member B | Merged PR #5: Add dark mode |

From top to bottom, this means:

1. Member B pushed two commits straight to main.
2. Member A pushed to the `feature/search` branch.
3. Member B merged PR #5 on the GitHub website.

## Installation

1. On the **main branch** of your project, add a file with this path and name:

   ```text
   .github/workflows/upload-recorder.yml
   ```

   On the GitHub website, choose **Add file → Create new file** and paste the whole path into the file name box.

2. Paste this into the file:

   ```yaml
   name: Record uploads

   on:
     push:
       branches: ['**']

   permissions:
     contents: write

   jobs:
     record:
       uses: xym0116/upload-recorder/.github/workflows/record.yml@v1
   ```

3. Commit and push to main. This push becomes the first record.

4. Wait about a minute and refresh the project page. An "Upload records" table appears at the bottom of the README. If it does not, see the [FAQ](#faq).

5. If the project already has other branches, merge main into them. A branch is only recorded if it contains this file.

You do not need to create the table yourself. If the README has no table, one is added at the bottom. If there is no README at all, one is created.

## Columns

| Column | Content |
| --- | --- |
| **Last updated** | When the record was written, in Taiwan time by default. The date is on the first line and the time is on the second. This is usually a few seconds to a minute after the push. |
| **GitHub ID** | The GitHub account of the person who pushed, who may not be the person who wrote the commits. For a PR merged on the website, it is the person who merged it. |
| **Summary** | The commit titles (the first line of each message) in this push, separated by semicolons. |

How the Summary is written:

| Situation | What it shows |
| --- | --- |
| Push to main | `Add login page; Fix typo` |
| Push to another branch | Starts with the branch name, for example `[feature/search] Add search box` |
| PR merged on the website | One line only, for example `Merged PR #5: Add dark mode` |

## What is and is not recorded

**Recorded:**

- Pushes to every branch.
- Files edited directly on the GitHub website (this also counts as a push).
- PRs merged on the website.

**Not recorded:**

- Pushes by bots.
- Deleted branches.
- Pushes that only contain automatic merge messages, such as `Merge branch 'main' into ...`.
- Pushes with no new commits, such as only creating a new branch.
- Other people's commits that came in with a merge.

**Where records are written:**

- Records from all branches are written only to the **README on main**. No commits are added to other branches. If your default branch is not called main, that default branch is used instead.
- The newest record is at the top, and only the latest 50 are kept.
- Only the text between two markers in the README is changed. The markers are invisible on the website, but you can see them when you edit the README: `<!-- upload-recorder:start -->` and `<!-- upload-recorder:end -->`.
- To move the table, move both markers together with the table between them. Each marker only works when it is **alone on its own line**.

## Settings

The defaults work without any settings. To change something, add `with:` at the end of the file and list only what you want to change:

```yaml
jobs:
  record:
    uses: xym0116/upload-recorder/.github/workflows/record.yml@v1
    with:
      max-rows: 100
      time-zone: Asia/Tokyo
      time-zone-label: UTC+9
```

| Setting | Default | What it does |
| --- | --- | --- |
| `max-rows` | `50` | How many records the table keeps |
| `readme-path` | `README.md` | Which file the table is written to |
| `time-zone` | `Asia/Taipei` | Which time zone to use |
| `time-zone-label` | `UTC+8` | The text in brackets after the time |

When you change the time zone, change both `time-zone` and `time-zone-label`. The text in brackets does not update by itself.

## FAQ

**The table did not appear. What should I do?**
Open the **Actions** tab of your project and look for "Record uploads":

- It is not there: check that the file path is `.github/workflows/upload-recorder.yml`, and that the branch you pushed contains this file.
- It has a red cross: open it and read the error message.
- It has a green tick but there is no new row: the push may be one of the [cases that are not recorded](#what-is-and-is-not-recorded). Open the run to see the reason.

**The error says permission denied (403 or Resource not accessible by integration).**
First check that the file contains these two lines, and do not remove them:

```yaml
permissions:
  contents: write
```

With these lines, you normally do not need to change the project's Settings. If it still fails, main may be protected, or your organization may limit what Actions can do. Ask an administrator.

**Why are there commits on main that I did not write?**
The bot makes them when it writes records. Their messages look like `docs: upload record by ... [upload-recorder] [skip ci]`. Because of this, you will often need to pull before you push to main. This is normal.

**Can I edit or delete records by hand?**
Yes, just edit the row in the README. Keep both markers, and keep each record on one line.

**Why are the commits in a PR not listed again when it is merged?**
They were already recorded when they were pushed to their branch, so the merge only adds one line: `Merged PR #n: title`.

**Are PRs from forks recorded?**
Pushes inside a fork are not recorded in the original project. One line is recorded when the PR is merged.

**Can I use it in a private project?**
Yes. If the project's Actions settings limit which workflows can be used, allow `xym0116/upload-recorder`, `actions/checkout` and `actions/github-script` first.

**How do I turn it off?**
Delete `.github/workflows/upload-recorder.yml` from every branch. The existing table stays until you delete it yourself.

## Known limitations

- **Rebase and merge**: PRs merged this way show each commit title instead of `Merged PR #n`.
- **Long summaries**: a Summary over 300 characters is cut off and ends with `…`.
- **Old branches**: a branch is only recorded if it contains `upload-recorder.yml`. Merge main into old branches first.
- **`[skip ci]`**: if the latest commit message contains `[skip ci]`, GitHub does not run the workflow, so nothing is recorded. Variants such as `[ci skip]` and `[no ci]` do the same.
- **Protected main**: if direct writes to main are not allowed, the bot may be unable to write records (not tested yet).
- **A commit may be recorded twice**: if you merge a branch on your own computer and push it, instead of merging a PR on the website, your own commits that were already recorded may be listed again.

These features are written but have not been tested on GitHub yet: keeping only 50 records, skipping bots, and Squash and merge.

## Files

| File | What it does |
| --- | --- |
| `.github/workflows/record.yml` | The main workflow that other projects call (a reusable workflow) |
| `scripts/record.js` | Summarizes the push and writes it to the table in the README |
| `.github/workflows/upload-recorder.yml` | Makes this project record its own uploads |

## Upload records

<!-- upload-recorder:start -->
| Last updated | GitHub&nbsp;ID | Summary |
| --- | :---: | --- |
| 2027-01-01<br>00:48&nbsp;(UTC+8) | [xym0116](https://github.com/xym0116) | Use general examples in the README |
| 2027-01-01<br>00:45&nbsp;(UTC+8) | [xym0116](https://github.com/xym0116) | Rename the account column to GitHub ID |
| 2027-01-01<br>00:43&nbsp;(UTC+8) | [xym0116](https://github.com/xym0116) | Shorten the account column title |
| 2027-01-01<br>00:39&nbsp;(UTC+8) | [xym0116](https://github.com/xym0116) | Put the time on its own line and center the account column |
| 2027-01-01<br>00:33&nbsp;(UTC+8) | [xym0116](https://github.com/xym0116) | Update the list of untested features |
| 2027-01-01<br>00:20&nbsp;(UTC+8) | [xym0116](https://github.com/xym0116) | Update GitHub actions to newer versions |
| 2027-01-01<br>00:09&nbsp;(UTC+8) | [xym0116](https://github.com/xym0116) | Make the README English only |
| 2027-01-01<br>00:04&nbsp;(UTC+8) | [xym0116](https://github.com/xym0116) | Put both languages in one README |
| 2027-01-01<br>00:00&nbsp;(UTC+8) | [xym0116](https://github.com/xym0116) | Add upload recorder |
<!-- upload-recorder:end -->
