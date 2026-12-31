# upload-recorder

<details>
<summary><b>English</b> (click to open)</summary>

Every time someone pushes, this tool adds a row to a table at the bottom of the README, showing **when it happened, who pushed, and what they uploaded**.

It is made for projects that several people work on together, such as group assignments: open the README and you can see everyone's uploads. It runs on GitHub Actions, so there is nothing to install. Each project only needs one extra file.

## Example

> ⚠️ This is made-up sample data, **not real records**. The real records are at the [bottom of this page](#upload-records).

| Last updated | GitHub account | Summary |
| --- | --- | --- |
| 2026-12-23 14:05 (UTC+8) | Member B | Add fire alarm; Fix door |
| 2026-12-23 13:40 (UTC+8) | Member A | [feature/cat] Cat runs away from fire |
| 2026-12-23 12:10 (UTC+8) | Member B | Merged PR #5: Add the briefing room |

From top to bottom, this means:

1. Member B pushed two commits straight to main.
2. Member A pushed to the `feature/cat` branch.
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
| **Last updated** | When the record was written, in Taiwan time by default, for example `2026-12-23 14:05 (UTC+8)`. This is usually a few seconds to a minute after the push. |
| **GitHub account** | The person who pushed, who may not be the person who wrote the commits. For a PR merged on the website, it is the person who merged it. |
| **Summary** | The commit titles (the first line of each message) in this push, separated by semicolons. |

How the Summary is written:

| Situation | What it shows |
| --- | --- |
| Push to main | `Add fire alarm; Fix door` |
| Push to another branch | Starts with the branch name, for example `[feature/cat] Cat runs away from fire` |
| PR merged on the website | One line only, for example `Merged PR #5: Add the briefing room` |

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

These features are written but have not been tested on GitHub yet: keeping only 50 records, skipping bots, Squash and merge, and use in other projects.

## Files

| File | What it does |
| --- | --- |
| `.github/workflows/record.yml` | The main workflow that other projects call (a reusable workflow) |
| `scripts/record.js` | Summarizes the push and writes it to the table in the README |
| `.github/workflows/upload-recorder.yml` | Makes this project record its own uploads |

</details>

<details open>
<summary><b>中文</b>（點這裡可以收合）</summary>

每次有人 push，就自動在 README 最下面的表格加一列，記下**什麼時候、誰、上傳了什麼**。

適合多人一起用 GitHub 做的專案，例如分組作業：打開 README 就能看到大家的上傳紀錄。它用 GitHub Actions 執行，不用安裝軟體，每個專案只要加一個檔案。

## 範例

> ⚠️ 這是示範用的假資料，**不是真的紀錄**。真的紀錄在[這一頁最下面](#upload-records)。

| Last updated | GitHub account | Summary |
| --- | --- | --- |
| 2026-12-23 14:05 (UTC+8) | 組員B | Add fire alarm; Fix door |
| 2026-12-23 13:40 (UTC+8) | 組員A | [feature/cat] Cat runs away from fire |
| 2026-12-23 12:10 (UTC+8) | 組員B | Merged PR #5: Add the briefing room |

由上到下的意思是：

1. 組員B 直接 push 到 main，這次有兩個 commit。
2. 組員A push 到 `feature/cat` 分支。
3. 組員B 在 GitHub 網頁上合併了 5 號 PR。

## 安裝步驟

1. 在你的專案的 **main 分支**新增一個檔案，路徑和檔名是：

   ```text
   .github/workflows/upload-recorder.yml
   ```

   在 GitHub 網頁上可以按 **Add file → Create new file**，把上面整串貼到檔名欄。

2. 檔案內容貼上這段：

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

3. Commit 並 push 到 main。這次 push 就會是第一筆紀錄。

4. 等大約一分鐘，重新整理專案首頁，README 最下面會出現「Upload records」表格。沒出現的話，請看[常見問題](#常見問題)。

5. 如果專案已經有其他分支，請把 main 合併進那些分支。分支裡要有這個檔案才會被記錄。

不用自己先做表格。README 裡沒有表格時會自動加在最下面，連 README 都沒有時會自動建立一個。

## 欄位說明

| 欄位 | 內容 |
| --- | --- |
| **Last updated** | 寫入紀錄的時間，預設是台灣時間，例如 `2026-12-23 14:05 (UTC+8)`。通常比 push 晚幾秒到一分鐘。 |
| **GitHub account** | push 的人，不一定是寫 commit 的人。在網頁合併 PR 時，是按下合併的人。 |
| **Summary** | 這次 push 的 commit 標題（訊息的第一行），有好幾個時用分號隔開。 |

Summary 的寫法：

| 情況 | 顯示方式 |
| --- | --- |
| push 到 main | `Add fire alarm; Fix door` |
| push 到其他分支 | 前面加分支名，例如 `[feature/cat] Cat runs away from fire` |
| 在網頁合併 PR | 只寫一行，例如 `Merged PR #5: Add the briefing room` |

## 會記和不會記什麼

**會記：**

- 每個分支的 push。
- 在 GitHub 網頁上直接編輯檔案（這也算 push）。
- 在網頁上合併 PR。

**不會記：**

- 機器人的 push。
- 刪除分支。
- 只有自動合併訊息的 push，例如 `Merge branch 'main' into ...`。
- 沒有新 commit 的 push，例如只是開一個新分支。
- 合併時一起帶進來的、別人的 commit。

**紀錄寫在哪裡：**

- 所有分支的紀錄都只寫進 **main 的 README**，不會在其他分支加 commit。如果專案的預設分支不叫 main，就寫進那個預設分支。
- 最新的在最上面，只保留最新 50 筆。
- 只會改 README 裡兩個標記中間的內容，其他地方不會動。標記在網頁上看不到，要編輯 README 才看得到：`<!-- upload-recorder:start -->` 和 `<!-- upload-recorder:end -->`。
- 想把表格換位置，就把這兩個標記和中間的表格一起搬走。兩個標記都要**單獨一行**才有效。

## 設定

不設定也能用。想改的話，在檔案最後加上 `with:`，只寫要改的項目就好：

```yaml
jobs:
  record:
    uses: xym0116/upload-recorder/.github/workflows/record.yml@v1
    with:
      max-rows: 100
      time-zone: Asia/Tokyo
      time-zone-label: UTC+9
```

| 設定 | 預設值 | 作用 |
| --- | --- | --- |
| `max-rows` | `50` | 表格最多保留幾筆 |
| `readme-path` | `README.md` | 表格寫進哪個檔案 |
| `time-zone` | `Asia/Taipei` | 用哪個時區的時間 |
| `time-zone-label` | `UTC+8` | 時間後面括號裡的文字 |

改時區時，`time-zone` 和 `time-zone-label` 要一起改，因為括號裡的文字不會自動跟著變。

## 常見問題

**表格沒有出現，怎麼辦？**
到專案的 **Actions** 分頁，看「Record uploads」：

- 沒有這一項：檢查檔案路徑是不是 `.github/workflows/upload-recorder.yml`，還有你 push 的分支裡有沒有這個檔案。
- 有，但是紅色叉叉：點進去看錯誤訊息。
- 綠色勾勾但沒有新的一列：這次 push 可能屬於[不會記的情況](#會記和不會記什麼)，點進去可以看到原因。

**錯誤訊息說權限不足（403 或 Resource not accessible by integration）？**
先確認檔案裡有這兩行，不要刪掉：

```yaml
permissions:
  contents: write
```

有這兩行，通常就不用改專案的 Settings。如果還是不行，可能是 main 有設保護，或是組織限制了 Actions 的權限，請問管理員。

**為什麼 main 會多出一些不是我寫的 commit？**
那是機器人在寫紀錄，訊息像 `docs: upload record by ... [upload-recorder] [skip ci]`。所以在 main 上 push 之前，常常要先 pull，這是正常的。

**紀錄可以手動修改或刪除嗎？**
可以，直接編輯 README 裡的那一列就好。請保留兩個標記，並讓每筆紀錄維持一行。

**PR 裡的 commit 為什麼合併時沒有再列一次？**
因為它們 push 到分支時已經記過了，合併時只寫一行 `Merged PR #n: 標題`。

**從 fork 發的 PR 會記錄嗎？**
在 fork 裡 push 的時候不會記到原本的專案，PR 合併進來時才會記一行。

**私人專案可以用嗎？**
可以。如果專案的 Actions 設定有限制能用哪些 workflow，要先允許 `xym0116/upload-recorder`、`actions/checkout` 和 `actions/github-script`。

**怎麼停用？**
刪掉 `.github/workflows/upload-recorder.yml`，每個分支都要刪。已經有的表格不會消失，不要的話再自己刪。

## 已知限制

- **Rebase and merge**：用這種方式合併 PR 時，會列出各個 commit 標題，不會寫成 `Merged PR #n`。
- **Summary 太長**：超過 300 字會截斷，最後顯示 `…`。
- **舊分支**：分支裡要有 `upload-recorder.yml` 才會被記錄，舊分支要先合併 main。
- **`[skip ci]`**：最新的 commit 訊息裡有 `[skip ci]` 時，GitHub 不會執行，所以不會記錄。`[ci skip]`、`[no ci]` 等寫法也一樣。
- **main 有設保護**：如果不准直接寫入 main，機器人可能寫不進去（還沒測過）。
- **同一個 commit 可能記兩次**：不是在網頁合併 PR，而是在自己電腦上合併分支再 push 時，你自己以前記過的 commit 可能會再列一次。

以下功能已經寫好，但還沒在 GitHub 上實際測過：只保留 50 筆、略過機器人、Squash and merge，以及在別的專案裡使用。

## 檔案說明

| 檔案 | 作用 |
| --- | --- |
| `.github/workflows/record.yml` | 給其他專案呼叫的主要流程（reusable workflow） |
| `scripts/record.js` | 整理這次 push 的內容，寫進 README 的表格 |
| `.github/workflows/upload-recorder.yml` | 讓這個專案也記錄自己的上傳 |

</details>

## Upload records

<!-- upload-recorder:start -->
| Last updated | GitHub account | Summary |
| --- | --- | --- |
| 2027-01-01 00:04 (UTC+8) | [xym0116](https://github.com/xym0116) | Put both languages in one README |
| 2027-01-01 00:00 (UTC+8) | [xym0116](https://github.com/xym0116) | Add upload recorder |
<!-- upload-recorder:end -->
