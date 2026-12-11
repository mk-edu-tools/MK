# 新北市蘆洲區鷺江國民小學｜3D 走路引導地圖（校門 → 研究大樓 1F 電梯）

專為**研習來賓**打造的互動式 3D 校園步行導引網頁，免安裝任何 App，手機與電腦瀏覽器開啟即可預覽從**民族路 7 號校門口**走進**研究大樓 1F 電梯口**的完整動線。

---

## 一鍵部署至 GitHub Pages

本專案已內建 `.nojekyll` 與 `.github/workflows/pages.yml` 自動部署工作流，所有路徑皆為相對路徑（`./...`），推送後即可在 GitHub Pages 運作：

### 方法 A：使用 Git 指令推送
```bash
git remote add origin https://github.com/<你的帳號>/<你的倉庫名稱>.git
git branch -M main
git push -u origin main
```

### 方法 B：直接在 GitHub 網頁上傳
1. 在 GitHub 建立一個新的 **Public** Repository（例如 `lcps-3d-walking-map`）。
2. 點選 **Add file → Upload files**，將本資料夾所有檔案與資料夾（含 `assets/`、`css/`、`js/`、`.github/`、`.nojekyll`）拖曳上傳並 Commit。

### 開啟 GitHub Pages 網址
1. 進入倉庫的 **Settings → Pages**。
2. **Build and deployment → Source** 選擇 **GitHub Actions**（或選擇 **Deploy from a branch** → `main` / `/ (root)`）。
3. 等待約 1 分鐘，即可取得公開網址：`https://<你的帳號>.github.io/<你的倉庫名稱>/`。
4. 開啟公開網址後，點選右上角 **「📱 分享」** 按鈕即可自動產生 QR Code 供研習來賓掃描！

---

## 如何替換為您的實拍照片（免改程式碼）

只要將手機實拍的 JPG 照片放進 `assets/photos/` 資料夾並依下列檔名命名，網頁會**自動優先顯示您的實拍照片**（未放置的站點則自動退回內建地標示意圖，不會破圖）：

| 檔案路徑 | 對應站點 | 建議拍攝畫面 |
| :--- | :--- | :--- |
| `assets/photos/01-gate.jpg` | 站點 1：校門口 | 校門正面入口、警衛室與校名牆 |
| `assets/photos/02-breezeway.jpg` | 站點 2：鷺江樓 1F 穿堂 | 走進穿堂的酒紅跑道、白鷺鷥圓柱或歡迎電視牆 |
| `assets/photos/03-track.jpg` | 站點 3：藍色操場入口 | 步出穿堂第一眼望向操場與正對面研究大樓 |
| `assets/photos/04-walkway.jpg` | 站點 4：沿途步道／轉彎處 | 實際建議行走的步道轉折點與方向指標 |
| `assets/photos/05-research-1f.jpg` | 站點 5：研究大樓 1F 入口 | 研究大樓一樓入口（司令台／健康中心／進門處） |
| `assets/photos/06-elevator.jpg` | 站點 6：研究大樓 1F 電梯口 | 電梯門正面、按鈕與旁邊樓層表 |
| `assets/photos/07-bade-elevator.jpg` | 選用（路線 B） | 八德樓透明無障礙電梯與黃色風雨走廊 |

---

## 專案結構

```text
lcps-3d-walking-map/
├── .github/workflows/pages.yml  # GitHub Pages 自動部署工作流
├── .nojekyll                    # 停用 Jekyll 避免靜態資源被過濾
├── .gitignore
├── index.html                   # 主頁面（含 Open Graph 分享預覽與 QR 分享視窗）
├── css/style.css                # 桌面與手機響應式玻璃擬態 UI
├── js/
│   ├── waypoints-config.js      # 站點文字、路線座標與照片自動載入設定
│   ├── campus-builder.js        # 鷺江國小 3D 建築與操場建模
│   └── app.js                   # 第一人稱走路導覽、自由漫遊、鳥瞰與平面小地圖
├── assets/photos/               # 實拍參考照片放置區
└── serve.ps1                    # Windows 本機預覽腳本（不影響 GitHub Pages）
```
