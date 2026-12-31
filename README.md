# upload-logger

**An automatic upload log for GitHub repositories.**

Every time someone pushes to your GitHub repository, upload-logger adds a row to a table at the bottom of its README: **when it happened, who pushed, and what they uploaded**.

It is made for teams that share a repository, such as group assignments: open the README and you can see everyone's uploads. It runs on GitHub Actions, so there is nothing to install. You only add one file to your repository.

## Example

> ⚠️ This is made-up sample data, **not real records**. This project's real records are at the [bottom of this page](#latest-50-upload-records).

| Last updated | GitHub&nbsp;ID | Summary |
| --- | :---: | --- |
| 2026-12-23<br>14:05&nbsp;(UTC+8) | Account B | Add login page; Fix typo |
| 2026-12-23<br>13:40&nbsp;(UTC+8) | Account A | [feature/search] Add search box |
| 2026-12-23<br>12:10&nbsp;(UTC+8) | Account B | Merged PR #5: Add dark mode |

From top to bottom:

1. Account B pushed two commits to main.
2. Account A pushed one commit to the `feature/search` branch.
3. Account B merged PR #5 on the GitHub website.

## Installation

1. Check that your project page on GitHub has an **Actions** tab. If it does not, go to **Settings → Actions → General**, choose **Allow all actions and reusable workflows**, and save.

2. On the **main branch**, create the file `.github/workflows/upload-logger.yml` with this content:

   ```yaml
   name: Record uploads

   on:
     push:
       branches: ['**']

   permissions:
     contents: write

   jobs:
     record:
       uses: xym0116/upload-logger/.github/workflows/record.yml@v1
   ```

3. Commit and push it to main. After about a minute, the table appears at the bottom of your README with this push as the first record. You do not need to create the table yourself.

4. If the project already has other branches, merge main into them. A branch is only recorded if it contains this file.

## Columns

| Column | Content |
| --- | --- |
| **Last updated** | When the record was written, usually within a minute of the push. Taiwan time by default. |
| **GitHub ID** | Who pushed. This may not be the person who wrote the commits. For a merged PR, it is the person who merged it. |
| **Summary** | The titles of the commits in the push, separated by semicolons. Branches other than main start with `[branch name]`. A PR merged on the website is one line: `Merged PR #n: title`. A branch merged on your own computer is one line too: `Merged branch name`. |

## What is and is not recorded

**Recorded:** pushes to every branch, files edited on the GitHub website, and PRs merged on the website.

**Not recorded:**

- Pushes by bots
- Deleted branches, and new branches without new commits
- Pushes that only contain automatic merge messages, such as `Merge branch 'main' into ...`
- Commits that were already recorded on another branch
- Other people's commits that came in with a merge

Records from all branches go into one table, in the README on main (or your default branch, if it has another name). The newest record is at the top.

The table shows the latest 50 records. Older ones are not deleted: they move to `UPLOAD_HISTORY.md`, next to the README, and a link to it appears below the table.

## Settings

The defaults work without any settings. To change something, add `with:` at the end of the file and list only what you want to change:

```yaml
jobs:
  record:
    uses: xym0116/upload-logger/.github/workflows/record.yml@v1
    with:
      max-rows: 100
```

| Setting | Default | What it does |
| --- | --- | --- |
| `max-rows` | `50` | How many records the table shows. If the table already exists, change the number in its title yourself. |
| `readme-path` | `README.md` | Which file the table is written to |
| `time-zone` | `Asia/Taipei` | Which time zone to use |
| `time-zone-label` | `UTC+8` | The text in brackets after the time. Change it together with `time-zone`. |

## FAQ

**There is no new record. What should I check?**
Open the **Actions** tab and look for "Record uploads":

- **No run:** the branch you pushed does not contain `.github/workflows/upload-logger.yml`, or the commit message contains `[skip ci]`.
- **Green tick:** the push is one of the [cases that are not recorded](#what-is-and-is-not-recorded). Open the run to see the reason.
- **Red cross:** open the run and read the error. For a permission error (403), check that the file still contains `permissions: contents: write`, and that main is not protected.

**Why are there commits on main that I did not write?**
The bot adds one each time it writes a record. Pull before you start working, or your push to main may be rejected.

**Can I move or edit the table?**
Yes. Edit or delete any row by hand, but keep each record on one line. The bot only changes the text between `<!-- upload-logger:start -->` and `<!-- upload-logger:end -->`, which you can see when you edit the README. To move the table, move both markers with it, and keep each one alone on its own line.

**Does it work in private projects?**
Yes. Runs in private projects use your GitHub Actions minutes.

**Are PRs from forks recorded?**
Only when they are merged. Pushes inside a fork are not recorded in the original project.

**How do I turn it off?**
Delete `.github/workflows/upload-logger.yml` from every branch. The existing table stays until you delete it.

## Known limitations

- **Rebase and merge:** the record lists each commit title instead of `Merged PR #n`.
- **Merging without a merge commit:** if you merge a branch on your own computer and git only fast-forwards, the branch name is unknown. The record shows `Merged:` and the commit titles instead.
- **Rewritten commits:** if you rebase or amend commits that were already pushed and force-push them, they are recorded again.
- **Long summaries:** a Summary over 300 characters is cut off and ends with `…`.
- **Old branches:** they are not recorded until you merge main into them.
- **`[skip ci]`:** if the latest commit message contains it, GitHub does not run the workflow, so nothing is recorded.
- **Protected main:** if direct writes to main are not allowed, the bot may be unable to write records (not tested yet).

Not tested on GitHub yet: moving old records to `UPLOAD_HISTORY.md`, skipping bots, and Squash and merge.

## Latest 50 upload records

<!-- upload-logger:start -->
| Last updated | GitHub&nbsp;ID | Summary |
| --- | :---: | --- |
| 2027-01-01<br>01:22&nbsp;(UTC+8) | [xym0116](https://github.com/xym0116) | Rename the project to upload-logger |
| 2027-01-01<br>01:09&nbsp;(UTC+8) | [xym0116](https://github.com/xym0116) | Merged branch test/merge |
| 2027-01-01<br>01:07&nbsp;(UTC+8) | [xym0116](https://github.com/xym0116) | [test/merge] Use account names in the example |
| 2027-01-01<br>01:03&nbsp;(UTC+8) | [xym0116](https://github.com/xym0116) | Keep older records and stop recording merged commits twice |
| 2027-01-01<br>00:53&nbsp;(UTC+8) | [xym0116](https://github.com/xym0116) | Simplify the README and add the MIT license |
| 2027-01-01<br>00:48&nbsp;(UTC+8) | [xym0116](https://github.com/xym0116) | Use general examples in the README |
| 2027-01-01<br>00:45&nbsp;(UTC+8) | [xym0116](https://github.com/xym0116) | Rename the account column to GitHub ID |
| 2027-01-01<br>00:43&nbsp;(UTC+8) | [xym0116](https://github.com/xym0116) | Shorten the account column title |
| 2027-01-01<br>00:39&nbsp;(UTC+8) | [xym0116](https://github.com/xym0116) | Put the time on its own line and center the account column |
| 2027-01-01<br>00:33&nbsp;(UTC+8) | [xym0116](https://github.com/xym0116) | Update the list of untested features |
| 2027-01-01<br>00:20&nbsp;(UTC+8) | [xym0116](https://github.com/xym0116) | Update GitHub actions to newer versions |
| 2027-01-01<br>00:09&nbsp;(UTC+8) | [xym0116](https://github.com/xym0116) | Make the README English only |
| 2027-01-01<br>00:04&nbsp;(UTC+8) | [xym0116](https://github.com/xym0116) | Put both languages in one README |
| 2027-01-01<br>00:00&nbsp;(UTC+8) | [xym0116](https://github.com/xym0116) | Add upload recorder |
<!-- upload-logger:end -->
