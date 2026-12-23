# 極光鈴聲研究所｜聖誕倒數互動遊戲

## 使用方式（Visual Studio Code）
1. 解壓縮 `christmas_snow_game.zip`。
2. 用 Visual Studio Code 開啟 `christmas_snow_game` 資料夾。
3. 安裝 VS Code 擴充套件 **Live Server**（如果尚未安裝）。
4. 在 `index.html` 按右鍵，選擇 **Open with Live Server**。
5. 瀏覽器會開啟遊戲；修改 HTML、CSS 或 JS 後存檔即可看到更新。

也可以直接用瀏覽器開啟 `index.html`，不過 Live Server 比較方便。

## 功能
- 自動計算距離下一個 12 月 25 日的倒數（天、時、分、秒）。
- Canvas 雪花背景，視窗大小改變時會自動調整。
- 鈴鐺／掉落物以隨機位置與速度出現。
- 使用 `mouseenter` 事件，滑鼠碰到物件就會收集，不需要點擊。
- 金鈴 +30、雪鈴 +15、星鈴 +50、冰晶 −20。
- 分數、收集數、碰到冰晶次數、進度條與最高紀錄。
- 暫停、重新開始、可開關的簡單音效。
- 手機與電腦版面自適應。

## 專題可說明的技術
- `Date`：計算聖誕節倒數。
- `requestAnimationFrame`：持續繪製雪花。
- `setInterval`：定時產生掉落物。
- `mouseenter`：游標進入掉落物時觸發收集。
- `localStorage`：保留最高分。
- CSS `@keyframes`：製作掉落動畫。
