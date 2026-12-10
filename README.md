# 3D 水上浮島多人遊戲

需要 Node.js 18 以上。解壓縮後在本資料夾開啟終端機：

```sh
npm install
npm start
```

瀏覽 http://localhost:3000 ，開兩個分頁並分別設定暱稱、開始玩。確認兩個角色同步、答題排行及聊天室。

Windows PowerShell 設定教師密碼（請自行替換）：

```powershell
$env:TEACHER_KEY = '請換成自己的密碼'
npm start
```

同一區域網路的其他裝置可以使用主機區域網路 IP 加上 :3000 連線，需允許防火牆的區域網路連線。公開部署請使用支援長時間 Node.js 與 WebSocket 的主機及 HTTPS，並將遊戲限制於班級使用。

GitHub Pages：只上傳 public 內的檔案至靜態網站。後端必須另外部署。後端環境變數 ALLOW_ORIGIN 設為 `https://你的帳號.github.io`（不含路徑）；開啟 GitHub Pages 網址時加上 `?server=https%3A%2F%2F你的後端網址`，實際使用時以 URL 編碼的真實後端網址替換。預設同源連線。PORT 預設 3000。

排行依答對題數、首次答對題數、完成先後排序。完成用時為伺服器接收加入到全部完成的時間。五題的答題結果仍由原前端上報，因此不具備正式考試防作弊能力。斷線重連可能產生新排行紀錄；伺服器重啟會清空所有紀錄。教師重置需 TEACHER_KEY，未設定即停用。聊天室只保留畫面最近 50 則，不持久化；請勿填寫個人敏感資料。

原上傳檔未包含 libraries/p5.min.js，已改用 CDN；遊戲需能存取 p5、Three.js 和 Socket.IO CDN。已完成 Node.js 語法檢查；尚未安裝依賴或實際測試多人連線。
