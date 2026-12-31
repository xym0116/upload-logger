**中文** | [English](README.en.md)

# upload-recorder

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

## Upload records

<!-- upload-recorder:start -->
| Last updated | GitHub account | Summary |
| --- | --- | --- |
| 2027-01-01 00:00 (UTC+8) | [xym0116](https://github.com/xym0116) | Add upload recorder |
<!-- upload-recorder:end -->
