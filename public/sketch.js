// 宣告紀錄滑鼠按下與前一次座標的變數（用於區分「點擊移動」與「拖曳旋轉」）
let prevMouseX = 0; // 紀錄上一幀滑鼠的 X 座標
let prevMouseY = 0; // 紀錄上一幀滑鼠的 Y 座標
let pressMouseX = 0; // 紀錄滑鼠剛按下瞬間的 X 座標
let pressMouseY = 0; // 紀錄滑鼠剛按下瞬間的 Y 座標
let isDraggingCamera = false; // 標記本次滑鼠按下是否已進入拖曳旋轉模式

// 宣告 p5.js 開局角色設定介面控制項變數
let p5Canvas; // p5.js 透明覆蓋層 2D 畫布
let nameInput; // 玩家暱稱輸入框
let shirtPicker; // 上衣顏色選擇器
let hairPicker; // 頭髮顏色選擇器
let hatCheckbox; // 是否戴帽子勾選框
let backpackCheckbox; // 是否背背包勾選框
let petCheckbox; // 是否帶著寵物勾選框
let startButton; // 「開始玩」按鈕
let reEditButton; // 右上角資訊框內的「重新設定」小按鈕

// 宣告數學選擇題彈窗控制項與答題狀態變數
let quizOptionButtons = []; // 存放 4 個選擇題選項按鈕的陣列
let quizCloseButton; // 考題視窗關閉／繼續前進按鈕
let quizFeedbackState = 'none'; // 答題回饋狀態：'none'(未作答)、'correct'(答對顯示打勾)、'wrong'(答錯顯示打叉)
let celebrationDismissed = false; // 標記玩家是否已關閉「全部答對完成訊息」慶祝視窗
let closeCelebrationBtn; // 關閉全部完成慶祝視窗的按鈕

// p5.js 的初始化設定函式（程式啟動時執行一次）
function setup() { // 開始定義 p5.js setup 函式
  p5Canvas = createCanvas(windowWidth, windowHeight); // 建立全螢幕 p5.js 畫布
  p5Canvas.position(0, 0); // 將畫布固定在視窗左上角 (0, 0)
  p5Canvas.style('z-index', '10'); // 設定層級為 10，使其疊加在 Three.js 3D 畫布上方
  p5Canvas.style('pointer-events', 'none'); // 讓畫布本身不阻擋滑鼠穿透，控制項則單獨開啟互動

  initThreeScene(); // 初始化 Three.js 3D 場景、平台、房屋、樹木、5 個集章點與 NPC 公仔
  createSetupBoxWidgets(); // 建立開局角色設定圓弧方框內的 p5.js 輸入控制項
  createQuizWidgets(); // 建立數學選擇題圓弧方框內的 4 個選項按鈕與關閉按鈕
} // 結束 setup 函式

// 建立開局設定圓弧方框內的 p5.js 表單控制項
function createSetupBoxWidgets() { // 開始定義開局控制項建立函式
  nameInput = createInput('小島探險家'); // 建立預設文字為「小島探險家」的輸入框
  nameInput.attribute('maxlength', '12'); // 限制最多輸入 12 個字元
  nameInput.style('font-family', '"Microsoft JhengHei", sans-serif'); // 設定繁體中文字型
  nameInput.style('font-size', '14px'); // 設定字體大小
  nameInput.style('padding', '6px 10px'); // 設定內邊距
  nameInput.style('border', '2px solid #cbd5e1'); // 設定淺灰邊框
  nameInput.style('border-radius', '8px'); // 設定圓角邊框
  nameInput.style('outline', 'none'); // 移除聚焦外框
  nameInput.style('z-index', '20'); // 確保顯示在畫布最上層

  shirtPicker = createColorPicker('#ff6b6b'); // 建立預設珊瑚紅色的上衣顏色選擇器
  shirtPicker.style('border', 'none'); // 移除預設邊框
  shirtPicker.style('background', 'transparent'); // 透明背景
  shirtPicker.style('cursor', 'pointer'); // 手形游標
  shirtPicker.style('z-index', '20'); // 顯示在最上層

  hairPicker = createColorPicker('#3b2f2f'); // 建立預設深棕色的頭髮顏色選擇器
  hairPicker.style('border', 'none'); // 移除預設邊框
  hairPicker.style('background', 'transparent'); // 透明背景
  hairPicker.style('cursor', 'pointer'); // 手形游標
  hairPicker.style('z-index', '20'); // 顯示在最上層

  hatCheckbox = createCheckbox(' 戴遮陽帽', true); // 預設勾選戴帽子
  hatCheckbox.style('font-family', '"Microsoft JhengHei", sans-serif'); // 設定字型
  hatCheckbox.style('font-size', '14px'); // 設定字體大小
  hatCheckbox.style('color', '#1e293b'); // 設定深色文字
  hatCheckbox.style('cursor', 'pointer'); // 手形游標
  hatCheckbox.style('z-index', '20'); // 顯示在最上層

  backpackCheckbox = createCheckbox(' 背小背包', true); // 預設勾選背背包
  backpackCheckbox.style('font-family', '"Microsoft JhengHei", sans-serif'); // 設定字型
  backpackCheckbox.style('font-size', '14px'); // 設定字體大小
  backpackCheckbox.style('color', '#1e293b'); // 設定深色文字
  backpackCheckbox.style('cursor', 'pointer'); // 手形游標
  backpackCheckbox.style('z-index', '20'); // 顯示在最上層

  petCheckbox = createCheckbox(' 帶小寵物', true); // 預設勾選帶寵物
  petCheckbox.style('font-family', '"Microsoft JhengHei", sans-serif'); // 設定字型
  petCheckbox.style('font-size', '14px'); // 設定字體大小
  petCheckbox.style('color', '#1e293b'); // 設定深色文字
  petCheckbox.style('cursor', 'pointer'); // 手形游標
  petCheckbox.style('z-index', '20'); // 顯示在最上層

  startButton = createButton('開始玩'); // 建立按鈕並顯示「開始玩」
  startButton.style('font-family', '"Microsoft JhengHei", sans-serif'); // 設定字型
  startButton.style('font-size', '16px'); // 設定字體大小
  startButton.style('font-weight', 'bold'); // 設定粗體字
  startButton.style('color', '#ffffff'); // 設定白色文字
  startButton.style('background', '#0284c7'); // 設定亮藍色按鈕底色
  startButton.style('border', 'none'); // 無邊框
  startButton.style('border-radius', '12px'); // 圓角按鈕
  startButton.style('cursor', 'pointer'); // 手形游標
  startButton.style('box-shadow', '0 4px 10px rgba(2, 132, 199, 0.35)'); // 柔和陰影
  startButton.style('z-index', '20'); // 顯示在最上層
  startButton.mousePressed(onStartPlayClicked); // 綁定按下「開始玩」的處理函式

  reEditButton = createButton('重新設定角色'); // 建立右上角資訊框內的重新設定按鈕
  reEditButton.style('font-family', '"Microsoft JhengHei", sans-serif'); // 設定字型
  reEditButton.style('font-size', '12px'); // 設定小字體
  reEditButton.style('font-weight', 'bold'); // 粗體
  reEditButton.style('color', '#0284c7'); // 藍色文字
  reEditButton.style('background', '#e0f2fe'); // 淺藍底色
  reEditButton.style('border', '1px solid #7dd3fc'); // 淺藍邊框
  reEditButton.style('border-radius', '8px'); // 圓角
  reEditButton.style('padding', '4px 10px'); // 內邊距
  reEditButton.style('cursor', 'pointer'); // 手形游標
  reEditButton.style('z-index', '20'); // 顯示在最上層
  reEditButton.hide(); // 開局設定階段先隱藏
  reEditButton.mousePressed(onReEditClicked); // 綁定點擊事件

  layoutAllWidgets(); // 計算並定位所有介面控制項的位置
} // 結束開局控制項建立函式

// 建立集章點數學選擇題圓弧方框的 4 個選項按鈕與關閉按鈕
function createQuizWidgets() { // 開始定義考題按鈕建立函式
  const labels = ['A', 'B', 'C', 'D']; // 四個選項代號
  for (let i = 0; i < 4; i++) { // 迴圈建立 4 個選項按鈕
    const btn = createButton(''); // 建立按鈕
    btn.style('font-family', '"Microsoft JhengHei", sans-serif'); // 設定繁體中文字型
    btn.style('font-size', '15px'); // 設定字體大小
    btn.style('font-weight', 'bold'); // 粗體字
    btn.style('color', '#1e293b'); // 深炭灰色文字
    btn.style('background', '#f8fafc'); // 淺灰白底色
    btn.style('border', '2px solid #cbd5e1'); // 淺灰邊框
    btn.style('border-radius', '12px'); // 圓角按鈕
    btn.style('cursor', 'pointer'); // 手形游標
    btn.style('text-align', 'left'); // 文字靠左對齊
    btn.style('padding', '0 16px'); // 左右內距
    btn.style('z-index', '30'); // 顯示在最上層
    btn.hide(); // 預設隱藏，踩到集章點時才顯示
    btn.mousePressed(() => onSelectQuizOption(i)); // 綁定選擇第 i 個選項的處理函式
    quizOptionButtons.push(btn); // 加入選項按鈕陣列
  } // 結束 4 個選項按鈕建立迴圈

  // 建立考題方框底部的「繼續探索 / 稍後再試」按鈕
  quizCloseButton = createButton('繼續探索'); // 建立關閉按鈕
  quizCloseButton.style('font-family', '"Microsoft JhengHei", sans-serif'); // 設定字型
  quizCloseButton.style('font-size', '14px'); // 設定字體大小
  quizCloseButton.style('font-weight', 'bold'); // 粗體
  quizCloseButton.style('color', '#ffffff'); // 白色文字
  quizCloseButton.style('background', '#64748b'); // 灰藍色底色
  quizCloseButton.style('border', 'none'); // 無邊框
  quizCloseButton.style('border-radius', '10px'); // 圓角
  quizCloseButton.style('cursor', 'pointer'); // 手形游標
  quizCloseButton.style('z-index', '30'); // 顯示在最上層
  quizCloseButton.hide(); // 預設隱藏
  quizCloseButton.mousePressed(closeMathQuizModal); // 綁定關閉考題視窗函式

  // 建立全部答對完成慶祝方框的「太棒了！繼續逛逛」按鈕
  closeCelebrationBtn = createButton('太棒了！繼續逛逛'); // 建立慶祝視窗關閉按鈕
  closeCelebrationBtn.style('font-family', '"Microsoft JhengHei", sans-serif'); // 設定字型
  closeCelebrationBtn.style('font-size', '15px'); // 設定字體大小
  closeCelebrationBtn.style('font-weight', 'bold'); // 粗體
  closeCelebrationBtn.style('color', '#ffffff'); // 白色文字
  closeCelebrationBtn.style('background', '#f97316'); // 亮橘色底色呼應集章圓圈
  closeCelebrationBtn.style('border', 'none'); // 無邊框
  closeCelebrationBtn.style('border-radius', '12px'); // 圓角
  closeCelebrationBtn.style('cursor', 'pointer'); // 手形游標
  closeCelebrationBtn.style('z-index', '35'); // 顯示在最上層
  closeCelebrationBtn.hide(); // 預設隱藏
  closeCelebrationBtn.mousePressed(() => { // 綁定點擊關閉慶祝視窗
    celebrationDismissed = true; // 標記玩家已關閉慶祝視窗
    closeCelebrationBtn.hide(); // 隱藏按鈕
  }); // 結束慶祝按鈕事件
} // 結束考題按鈕建立函式

// 動態計算並對齊所有 UI 圓弧方框內部控制項的位置
function layoutAllWidgets() { // 開始定義控制項排版函式
  // 1. 開局設定方框置中排版
  const boxW = 360; // 開局設定圓弧方框寬度
  const boxH = 385; // 開局設定圓弧方框高度
  const boxX = (width - boxW) / 2; // 水平置中 X 座標
  const boxY = (height - boxH) / 2; // 垂直置中 Y 座標

  if (nameInput) { nameInput.position(boxX + 125, boxY + 74); nameInput.size(195, 24); } // 定位暱稱輸入框
  if (shirtPicker) { shirtPicker.position(boxX + 125, boxY + 124); shirtPicker.size(65, 32); } // 定位上衣顏色
  if (hairPicker) { hairPicker.position(boxX + 255, boxY + 124); hairPicker.size(65, 32); } // 定位頭髮顏色
  if (hatCheckbox) hatCheckbox.position(boxX + 36, boxY + 185); // 定位帽子勾選框
  if (backpackCheckbox) backpackCheckbox.position(boxX + 142, boxY + 185); // 定位背包勾選框
  if (petCheckbox) petCheckbox.position(boxX + 248, boxY + 185); // 定位寵物勾選框
  if (startButton) { startButton.position(boxX + 36, boxY + 312); startButton.size(boxW - 72, 44); } // 定位開始玩按鈕

  // 2. 右上角資訊框內的「重新設定角色」小按鈕排版
  if (reEditButton) { // 定位右上角重新設定按鈕
    const hudW = 285; // 右上角資訊框寬度
    const hudX = width - hudW - 20; // 右上角資訊框 X 座標
    const hudY = 20; // 右上角資訊框 Y 座標
    reEditButton.position(hudX + hudW - 110, hudY + 14); // 放在標題列右側
  } // 結束右上角按鈕排版

  // 3. 中央數學選擇題考題方框的 4 個選項按鈕排版
  const qW = 420; // 考題圓弧方框寬度
  const qH = 420; // 考題圓弧方框高度
  const qX = (width - qW) / 2; // 考題方框水平置中 X
  const qY = (height - qH) / 2; // 考題方框垂直置中 Y

  for (let i = 0; i < quizOptionButtons.length; i++) { // 逐一排列 4 個選項按鈕
    const btn = quizOptionButtons[i]; // 取得第 i 個按鈕
    btn.position(qX + 32, qY + 150 + i * 48); // 垂直等距排列四個選項
    btn.size(qW - 64, 40); // 設定選項按鈕寬高
  } // 結束選項按鈕排版

  if (quizCloseButton) { // 定位考題底部按鈕
    quizCloseButton.position(qX + (qW - 140) / 2, qY + 362); // 置中於方框底部
    quizCloseButton.size(140, 38); // 設定按鈕寬高
  } // 結束考題底部按鈕排版

  if (closeCelebrationBtn) { // 定位全部完成慶祝方框按鈕
    const cW = 360; // 慶祝方框寬度
    const cH = 220; // 慶祝方框高度
    const cX = (width - cW) / 2; // 水平置中 X
    const cY = (height - cH) / 2; // 垂直置中 Y
    closeCelebrationBtn.position(cX + (cW - 180) / 2, cY + 156); // 置中於慶祝方框底部
    closeCelebrationBtn.size(180, 42); // 設定按鈕寬高
  } // 結束慶祝按鈕排版
} // 結束所有控制項排版函式

// 開啟集章點數學選擇題圓弧方框（由 scene.js 在玩家踩到空心橘色圓圈時呼叫）
function openMathQuizModal(spot) { // 開始定義開啟考題方框函式
  activeStamp = spot; // 設定目前正在作答的集章點
  quizFeedbackState = 'none'; // 重置答題回饋為未作答狀態
  layoutAllWidgets(); // 確保按鈕位置對齊視窗中央

  const optionPrefixes = ['A. ', 'B. ', 'C. ', 'D. ']; // 四個選項前綴字母
  for (let i = 0; i < 4; i++) { // 更新並顯示 4 個選項按鈕文字與樣式
    const btn = quizOptionButtons[i]; // 取得第 i 個按鈕
    btn.html(optionPrefixes[i] + spot.options[i]); // 填入選項文字
    btn.style('background', '#f8fafc'); // 恢復預設淺灰白底色
    btn.style('border', '2px solid #cbd5e1'); // 恢復預設邊框
    btn.style('color', '#1e293b'); // 恢復深色文字
    btn.removeAttribute('disabled'); // 解除停用狀態允許點擊
    btn.show(); // 顯示選項按鈕
  } // 結束選項按鈕設定

  quizCloseButton.html('稍後再答'); // 設定底部關閉按鈕文字
  quizCloseButton.style('background', '#64748b'); // 灰藍色底色
  quizCloseButton.show(); // 顯示關閉按鈕
} // 結束開啟考題方框函式

// 當玩家點擊四個數學選項之一時執行判斷（答對顯示打勾並把圓圈變實心橘色，答錯顯示打叉）
function onSelectQuizOption(selectedIndex) { // 開始定義選項點擊判斷函式
  if (!activeStamp || quizFeedbackState === 'correct') return; // 若已答對則不再重複觸發

  if (selectedIndex === activeStamp.correctIndex) { // 1. 玩家答對了！
    quizFeedbackState = 'correct'; // 切換狀態為答對（畫面將繪製綠色打勾符號 ✓）
    markStampAsSolved(activeStamp); // 呼叫 scene.js 將該地點的空心橘色圓圈改畫為實心橘色圓圈！

    // 將選中的正確選項按鈕標示為綠色成功樣式並鎖定按鈕
    for (let i = 0; i < 4; i++) { // 走訪四個選項按鈕
      const btn = quizOptionButtons[i]; // 取得按鈕
      btn.attribute('disabled', ''); // 鎖定按鈕避免重複點擊
      if (i === selectedIndex) { // 正確選項顯示亮綠色
        btn.style('background', '#dcfce7'); // 淺綠底色
        btn.style('border', '2px solid #16a34a'); // 深綠邊框
        btn.style('color', '#15803d'); // 深綠文字
      } // 結束正確選項樣式
    } // 結束選項樣式更新

    quizCloseButton.html('完成集章！繼續前進'); // 更新底部按鈕為完成提示
    quizCloseButton.style('background', '#16a34a'); // 改為綠色確認按鈕
  } else { // 2. 玩家答錯了！
    quizFeedbackState = 'wrong'; // 切換狀態為答錯（畫面將繪製紅色打叉符號 ✗）
    const wrongBtn = quizOptionButtons[selectedIndex]; // 取得答錯的選項按鈕
    wrongBtn.style('background', '#fee2e2'); // 淺紅底色提示答錯
    wrongBtn.style('border', '2px solid #dc2626'); // 紅色邊框
    wrongBtn.style('color', '#b91c1c'); // 紅色文字
  } // 結束答對與答錯判斷
} // 結束選項點擊判斷函式

// 關閉數學選擇題圓弧方框並恢復玩家自由移動
function closeMathQuizModal() { // 開始定義關閉考題方框函式
  if (activeStamp) { // 若有開啟中的集章點
    activeStamp.cooldown = true; // 設定短暫冷卻避免站在原地立刻又彈出視窗
  } // 結束冷卻設定
  activeStamp = null; // 清除目前考題狀態
  quizFeedbackState = 'none'; // 重置回饋狀態

  for (let btn of quizOptionButtons) { // 隱藏所有 4 個選項按鈕
    btn.hide(); // 隱藏按鈕
  } // 結束隱藏選項迴圈
  if (quizCloseButton) quizCloseButton.hide(); // 隱藏底部關閉按鈕

  // 若全部 5 個集章點皆已答對完成，顯示「全部完成訊息」慶祝視窗按鈕
  const progressInfo = getStampProgressInfo(); // 取得目前集章進度
  if (progressInfo.allCompleted && !celebrationDismissed && closeCelebrationBtn) { // 確認全部答對且尚未關閉過
    layoutAllWidgets(); // 對齊按鈕位置
    closeCelebrationBtn.show(); // 顯示慶祝視窗關閉按鈕
  } // 結束全部完成按鈕顯示
} // 結束關閉考題方框函式

// 當玩家按下「開始玩」按鈕時執行：建立玩家角色、隱藏開局設定方框並進入場景移動模式
function onStartPlayClicked() { // 開始定義「開始玩」點擊處理函式
  const nicknameVal = nameInput.value().trim() || '小島探險家'; // 讀取玩家輸入的暱稱
  const shirtVal = shirtPicker.value(); // 讀取上衣顏色十六進位色碼
  const hairVal = hairPicker.value(); // 讀取頭髮顏色十六進位色碼
  const hatVal = hatCheckbox.checked(); // 讀取是否戴帽子
  const backpackVal = backpackCheckbox.checked(); // 讀取是否背背包
  const petVal = petCheckbox.checked(); // 讀取是否帶寵物

  spawnPlayer({ // 呼叫 scene.js 生成 3D 玩家公仔並開啟移動權限
    nickname: nicknameVal, // 暱稱
    shirtColor: shirtVal, // 上衣顏色
    hairColor: hairVal, // 頭髮顏色
    hasHat: hatVal, // 是否戴帽子
    hasBackpack: backpackVal, // 是否背背包
    hasPet: petVal // 是否帶著寵物
  }); // 結束玩家生成呼叫

  // 隱藏開局設定圓弧方框內的所有輸入控制項
  nameInput.hide(); // 隱藏暱稱輸入框
  shirtPicker.hide(); // 隱藏上衣顏色選擇器
  hairPicker.hide(); // 隱藏頭髮顏色選擇器
  hatCheckbox.hide(); // 隱藏帽子勾選框
  backpackCheckbox.hide(); // 隱藏背包勾選框
  petCheckbox.hide(); // 隱藏寵物勾選框
  startButton.hide(); // 隱藏「開始玩」按鈕

  layoutAllWidgets(); // 更新右上角按鈕位置
  reEditButton.show(); // 顯示重新設定按鈕
} // 結束「開始玩」點擊處理函式

// 當玩家點擊右上角「重新設定角色」時，重新顯示開局設定圓弧方框
function onReEditClicked() { // 開始定義重新設定處理函式
  if (activeStamp !== null) closeMathQuizModal(); // 若正開啟考題則先關閉
  gameStarted = false; // 暫停場景點擊移動
  if (playerObj) playerObj.isMoving = false; // 停止玩家當前移動

  nameInput.show(); // 顯示暱稱輸入框
  shirtPicker.show(); // 顯示上衣顏色選擇器
  hairPicker.show(); // 顯示頭髮顏色選擇器
  hatCheckbox.show(); // 顯示帽子勾選框
  backpackCheckbox.show(); // 顯示背包勾選框
  petCheckbox.show(); // 顯示寵物勾選框
  startButton.show(); // 顯示「開始玩」按鈕
  reEditButton.hide(); // 隱藏重新設定按鈕
} // 結束重新設定處理函式

// p5.js 的主繪圖迴圈函式（每秒執行約 60 次）
function draw() { // 開始定義 p5.js draw 函式
  const timeSec = millis() / 1000.0; // 取得程式經過的總秒數
  updateSceneAnimation(timeSec); // 更新 3D 場景中 NPC 與玩家的移動及動畫狀態
  renderThreeScene(); // 渲染最新的 Three.js 3D 畫面

  clear(); // 清除上一幀的 2D 繪圖保持背景透明

  if (!gameStarted) { // 1. 尚未按下「開始玩」時，顯示中央開局角色設定圓弧方框
    drawInitialSetupBox(); // 繪製開局設定方框
  } else { // 2. 已進入遊戲後，同時顯示左上角集章進度方框與右上角玩家資訊方框
    drawTopLeftStampProgressBox(); // 繪製左上角「5 個集章點打勾進度」圓弧方框
    drawTopRightPlayerInfoBox(); // 繪製右上角「玩家角色設定與實際即時資訊」圓弧方框

    // 3. 若玩家踩到集章點觸發考題，在畫面中央繪製四選一數學選擇題圓弧方框
    if (activeStamp !== null) { // 判斷是否有開啟中的集章考題
      drawMathQuizBox(); // 繪製數學選擇題與打勾/打叉回饋方框
    } else { // 若無開啟考題，檢查是否 5 題全部答對並顯示完成訊息
      const progressInfo = getStampProgressInfo(); // 取得進度統計
      if (progressInfo.allCompleted && !celebrationDismissed) { // 全部答對且玩家尚未關閉慶祝視窗
        drawAllCompletedCelebrationBox(); // 繪製全部答對完成訊息圓弧方框
      } // 結束全部完成視窗判斷
    } // 結束考題與完成視窗分支
  } // 結束介面狀態切換判斷
} // 結束 draw 函式

// 在場景「左上角」繪製 5 個集章點的打勾進度圓弧方框
function drawTopLeftStampProgressBox() { // 開始定義左上角集章進度方框函式
  const progressInfo = getStampProgressInfo(); // 取得目前已完成與總數資訊
  const boxW = 285; // 左上角進度方框寬度
  const boxH = 128; // 左上角進度方框高度
  const boxX = 20; // 距離視窗左邊界 20 像素
  const boxY = 20; // 距離視窗頂部 20 像素
  const r = 18; // 圓弧半徑 18 像素

  // 繪製柔和陰影
  noStroke(); // 無邊框
  fill(15, 23, 42, 45); // 半透明深色陰影
  rect(boxX + 3, boxY + 5, boxW, boxH, r); // 繪製陰影方框

  // 繪製主圓弧方框（全部完成時邊框變為亮橘金色）
  stroke(progressInfo.allCompleted ? color(249, 115, 22) : color(253, 186, 116)); // 橘色系外框線
  strokeWeight(2); // 邊框粗細
  fill(255, 255, 255, 236); // 潔白微透明底色
  rect(boxX, boxY, boxW, boxH, r); // 繪製左上角圓弧方框

  // 繪製標題與完成數量統計
  noStroke(); // 無邊框
  fill(15, 23, 42); // 深炭灰文字
  textFont('Microsoft JhengHei'); // 設定字型
  textAlign(LEFT, CENTER); // 靠左垂直置中
  textSize(15); // 標題字體大小
  textStyle(BOLD); // 粗體
  text('小島集章挑戰進度', boxX + 16, boxY + 24); // 左上角方框標題

  // 右側顯示「已答對數 / 5」徽章
  fill(progressInfo.allCompleted ? color(22, 163, 74) : color(234, 88, 12)); // 全部完成變綠色，進行中為橘色
  textAlign(RIGHT, CENTER); // 靠右對齊
  textSize(14); // 字體大小
  text(`${progressInfo.solvedCount} / ${progressInfo.totalCount}`, boxX + boxW - 16, boxY + 24); // 顯示進度分數

  // 繪製橫向 5 個集章圓圈格（未完成顯示空心橘圈，已答對顯示實心橘圈與白色打勾 ✓）
  const startX = boxX + 40; // 第一個集章圓圈中心 X 座標
  const circleY = boxY + 66; // 集章圓圈中心 Y 座標
  const gap = 51; // 每個圓圈之間的水平間距

  stampSpots.forEach((spot, idx) => { // 逐一繪製 5 個集章點狀態圖示
    const cx = startX + idx * gap; // 計算第 idx 個圓圈中心 X 座標

    if (spot.solved) { // 若此集章點已答對：畫上實心橘色圓圈 + 白色打勾符號 ✓
      noStroke(); // 無邊框
      fill(249, 115, 22); // 亮橘色實心填充
      ellipse(cx, circleY, 34, 34); // 繪製實心橘色圓圈

      // 手繪精緻白色打勾符號（✓）
      stroke(255, 255, 255); // 純白色線條
      strokeWeight(3.2); // 打勾線條粗細
      noFill(); // 不填滿
      beginShape(); // 開始繪製打勾折線
      vertex(cx - 8, circleY); // 打勾左起點
      vertex(cx - 2, circleY + 6); // 打勾底部轉折點
      vertex(cx + 9, circleY - 6); // 打勾右上終點
      endShape(); // 結束打勾折線
    } else { // 若尚未答對：畫上空心橘色圓圈 + 集章編號
      stroke(249, 115, 22); // 亮橘色外框
      strokeWeight(2.5); // 外框粗細
      fill(255, 247, 237); // 極淡橘白底色
      ellipse(cx, circleY, 34, 34); // 繪製空心橘色圓圈

      noStroke(); // 取消邊框
      fill(234, 88, 12); // 深橘色編號文字
      textAlign(CENTER, CENTER); // 置中對齊
      textSize(13); // 編號字體大小
      textStyle(BOLD); // 粗體
      text(spot.id, cx, circleY + 1); // 顯示集章編號 1~5
    } // 結束已答對與未答對圖示分支
  }); // 結束 5 個集章圖示迴圈

  // 繪製底部進度提示文字（全部答對時顯示完成訊息）
  noStroke(); // 無邊框
  textAlign(CENTER, CENTER); // 水平置中
  textSize(12.5); // 提示字體大小
  if (progressInfo.allCompleted) { // 若 5 個集章點全部答對
    fill(22, 163, 74); // 亮綠色完成訊息文字
    textStyle(BOLD); // 粗體強調
    text('🎉 恭喜全部答對！所有集章已完成！', boxX + boxW / 2, boxY + 106); // 左上角顯示完成訊息
  } else { // 尚未全部完成時提示玩家踩上空心橘色圓圈
    fill(100, 116, 139); // 灰藍色提示文字
    textStyle(NORMAL); // 一般字重
    text('走進地圖上的空心橘色圓圈即可挑戰數學題！', boxX + boxW / 2, boxY + 106); // 操作引導文字
  } // 結束底部提示文字判斷
} // 結束左上角集章進度方框函式

// 在畫面中央繪製「數學四選一考題」圓弧方框，並根據作答結果顯示打勾 ✓ 或打叉 ✗ 符號
function drawMathQuizBox() { // 開始定義數學考題方框函式
  if (!activeStamp) return; // 確認有作用中的集章點

  // 繪製半透明暗色背景遮罩突顯考題視窗
  noStroke(); // 無邊框
  fill(15, 23, 42, 110); // 半透明深藍灰遮罩
  rect(0, 0, width, height); // 覆蓋全畫面

  const qW = 420; // 考題圓弧方框寬度
  const qH = 420; // 考題圓弧方框高度
  const qX = (width - qW) / 2; // 水平置中 X
  const qY = (height - qH) / 2; // 垂直置中 Y
  const r = 24; // 圓弧半徑 24 像素

  // 繪製方框柔和陰影
  fill(0, 0, 0, 55); // 半透明陰影
  rect(qX + 4, qY + 8, qW, qH, r); // 繪製陰影方框

  // 繪製白色圓弧主方框（答對變綠框、答錯變紅框、未作答為橘框）
  if (quizFeedbackState === 'correct') { // 答對狀態
    stroke(22, 163, 74); // 綠色邊框
  } else if (quizFeedbackState === 'wrong') { // 答錯狀態
    stroke(220, 38, 38); // 紅色邊框
  } else { // 未作答狀態
    stroke(249, 115, 22); // 亮橘色邊框
  } // 結束邊框色判斷
  strokeWeight(3); // 邊框粗細 3 像素
  fill(255, 255, 255, 252); // 潔白底色
  rect(qX, qY, qW, qH, r); // 繪製考題圓弧方框

  // 繪製集章點標題
  noStroke(); // 取消邊框
  fill(234, 88, 12); // 亮橘色標題字
  textFont('Microsoft JhengHei'); // 設定字型
  textAlign(LEFT, CENTER); // 靠左對齊
  textSize(16); // 標題大小
  textStyle(BOLD); // 粗體
  text(`📍 ${activeStamp.title} — 數學挑戰`, qX + 28, qY + 30); // 顯示集章點名稱

  // 繪製分隔線
  stroke(226, 232, 240); // 淺灰分隔線
  strokeWeight(1.5); // 粗細
  line(qX + 24, qY + 52, qX + qW - 24, qY + 52); // 繪製分隔線

  // 繪製數學題目文字（支援自動換行）
  noStroke(); // 取消邊框
  fill(30, 41, 59); // 深色題目文字
  textAlign(LEFT, TOP); // 靠左上對齊
  textSize(15.5); // 題目字體大小
  textStyle(BOLD); // 粗體
  text(activeStamp.question, qX + 32, qY + 66, qW - 64, 76); // 在指定寬度內自動換行顯示題目

  // 若玩家已選擇答案，在考題右上角繪製大型「打勾 ✓」或「打叉 ✗」符號與提示文字
  if (quizFeedbackState === 'correct') { // 1. 答對：繪製綠色圓形底 + 白色打勾符號 ✓
    const iconX = qX + qW - 44; // 圖示中心 X
    const iconY = qY + 30; // 圖示中心 Y
    noStroke(); // 無邊框
    fill(22, 163, 74); // 亮綠色圓底
    ellipse(iconX, iconY, 32, 32); // 繪製綠色圓形

    stroke(255, 255, 255); // 純白線條
    strokeWeight(3.5); // 線條粗細
    noFill(); // 不填滿
    beginShape(); // 開始繪製打勾符號 ✓
    vertex(iconX - 8, iconY); // 左起點
    vertex(iconX - 2, iconY + 6); // 底部轉折點
    vertex(iconX + 8, iconY - 6); // 右上終點
    endShape(); // 結束打勾繪製

    noStroke(); // 無邊框
    fill(22, 163, 74); // 綠色文字
    textAlign(CENTER, CENTER); // 置中
    textSize(13.5); // 提示字大小
    text('✓ 答對了！地點已蓋上實心橘色印章！', qX + qW / 2, qY + 346); // 顯示答對與實心圓圈提示
  } else if (quizFeedbackState === 'wrong') { // 2. 答錯：繪製紅色圓形底 + 白色打叉符號 ✗
    const iconX = qX + qW - 44; // 圖示中心 X
    const iconY = qY + 30; // 圖示中心 Y
    noStroke(); // 無邊框
    fill(220, 38, 38); // 亮紅色圓底
    ellipse(iconX, iconY, 32, 32); // 繪製紅色圓形

    stroke(255, 255, 255); // 純白線條
    strokeWeight(3.5); // 線條粗細
    line(iconX - 6, iconY - 6, iconX + 6, iconY + 6); // 繪製打叉第一條斜線
    line(iconX + 6, iconY - 6, iconX - 6, iconY + 6); // 繪製打叉第二條斜線

    noStroke(); // 無邊框
    fill(220, 38, 38); // 紅色文字
    textAlign(CENTER, CENTER); // 置中
    textSize(13.5); // 提示字大小
    text('✗ 答錯囉！請再算算看其他選項！', qX + qW / 2, qY + 346); // 顯示答錯提示
  } // 結束打勾與打叉回饋繪製
} // 結束數學考題方框函式

// 當 5 個集章點全部答對後，在畫面中央顯示「全部完成訊息」慶祝圓弧方框
function drawAllCompletedCelebrationBox() { // 開始定義全部完成慶祝方框函式
  noStroke(); // 無邊框
  fill(15, 23, 42, 110); // 半透明背景遮罩
  rect(0, 0, width, height); // 覆蓋全畫面

  const cW = 360; // 慶祝圓弧方框寬度
  const cH = 220; // 慶祝圓弧方框高度
  const cX = (width - cW) / 2; // 水平置中 X
  const cY = (height - cH) / 2; // 垂直置中 Y
  const r = 24; // 圓弧半徑 24 像素

  // 繪製陰影與金橘色邊框白色方框
  fill(0, 0, 0, 50); // 陰影
  rect(cX + 4, cY + 8, cW, cH, r); // 繪製陰影方框

  stroke(249, 115, 22); // 亮橘色邊框
  strokeWeight(3); // 邊框粗細
  fill(255, 255, 255, 250); // 純白底色
  rect(cX, cY, cW, cH, r); // 繪製慶祝圓弧方框

  // 繪製大型綠色打勾徽章
  noStroke(); // 無邊框
  fill(22, 163, 74); // 亮綠色圓底
  ellipse(cX + cW / 2, cY + 46, 46, 46); // 繪製圓形徽章
  stroke(255, 255, 255); // 白色打勾線
  strokeWeight(4); // 粗線條
  noFill(); // 不填滿
  beginShape(); // 開始繪製打勾
  vertex(cX + cW / 2 - 11, cY + 46); // 左起點
  vertex(cX + cW / 2 - 3, cY + 54); // 底部轉折點
  vertex(cX + cW / 2 + 12, cY + 38); // 右上終點
  endShape(); // 結束打勾繪製

  // 繪製完成祝賀文字
  noStroke(); // 無邊框
  fill(15, 23, 42); // 深炭灰標題
  textFont('Microsoft JhengHei'); // 設定字型
  textAlign(CENTER, CENTER); // 置中對齊
  textSize(20); // 標題大小
  textStyle(BOLD); // 粗體
  text('恭喜完成全部 5 個集章挑戰！', cX + cW / 2, cY + 94); // 顯示主祝賀標題

  fill(71, 85, 105); // 副標題文字色
  textSize(13.5); // 副標題大小
  textStyle(NORMAL); // 一般字重
  text('所有集章點都已蓋上實心橘色印章，\n你真是太厲害了！', cX + cW / 2, cY + 128); // 顯示完成說明訊息
} // 結束全部完成慶祝方框函式

// 使用 p5.js 繪製開局「玩家角色設定」的圓弧方框
function drawInitialSetupBox() { // 開始定義開局設定圓弧方框繪製函式
  noStroke(); // 無邊框
  fill(15, 23, 42, 120); // 深藍灰半透明遮罩
  rect(0, 0, width, height); // 覆蓋整個視窗

  const boxW = 360; // 圓弧方框寬度
  const boxH = 385; // 圓弧方框高度
  const boxX = (width - boxW) / 2; // 方框水平置中 X 座標
  const boxY = (height - boxH) / 2; // 方框垂直置中 Y 座標
  const cornerRadius = 24; // 圓弧半徑 24 像素

  fill(0, 0, 0, 50); // 半透明黑色陰影
  rect(boxX + 4, boxY + 8, boxW, boxH, cornerRadius); // 繪製帶圓弧的陰影方框

  stroke(226, 232, 240); // 淺灰藍色細邊框
  strokeWeight(2); // 邊框粗細 2 像素
  fill(255, 255, 255, 248); // 純白高不透明度底色
  rect(boxX, boxY, boxW, boxH, cornerRadius); // 使用 p5.js rect() 繪製圓弧方框

  noStroke(); // 取消邊框
  fill(15, 23, 42); // 深炭灰色文字
  textFont('Microsoft JhengHei'); // 設定繁體中文字型
  textAlign(CENTER, TOP); // 水平置中對齊
  textSize(21); // 標題字體大小
  textStyle(BOLD); // 粗體字
  text('玩家角色設定', boxX + boxW / 2, boxY + 22); // 繪製主標題

  stroke(226, 232, 240); // 淺灰分隔線顏色
  strokeWeight(1.5); // 分隔線粗細
  line(boxX + 28, boxY + 56, boxX + boxW - 28, boxY + 56); // 繪製標題下方分隔線

  noStroke(); // 取消邊框
  fill(51, 65, 85); // 深灰標籤文字色
  textAlign(LEFT, CENTER); // 靠左垂直置中對齊
  textSize(14); // 標籤字體大小
  textStyle(BOLD); // 粗體
  text('玩家暱稱：', boxX + 36, boxY + 90); // 暱稱標籤
  text('上衣顏色：', boxX + 36, boxY + 140); // 上衣顏色標籤
  text('頭髮顏色：', boxX + 195, boxY + 140); // 頭髮顏色標籤

  fill(241, 245, 249); // 淺灰藍色底框
  rect(boxX + 26, boxY + 174, boxW - 52, 42, 12); // 繪製配件區小圓弧方框

  fill(224, 242, 254); // 淡天藍色底框
  rect(boxX + 26, boxY + 230, boxW - 52, 66, 12); // 繪製說明區小圓弧方框
  fill(3, 105, 161); // 深藍色說明文字
  textSize(12); // 小字體
  textStyle(NORMAL); // 一般字重
  textAlign(LEFT, TOP); // 靠左對齊
  text('• 按下「開始玩」後即可進入場景移動玩家\n• 走進地圖上的 5 個空心橘色圓圈答題集章\n• 按住左鍵拖曳旋轉視角，滾輪縮放場景', boxX + 38, boxY + 240); // 繪製操作規則說明
} // 結束開局設定圓弧方框繪製函式

// 使用 p5.js 在場景「右上角」繪製玩家角色設定與實際即時資訊的圓弧方框
function drawTopRightPlayerInfoBox() { // 開始定義右上角玩家資訊圓弧方框函式
  if (!playerObj || !playerObj.config) return; // 確認玩家物件與設定已存在

  const cfg = playerObj.config; // 取得玩家角色設定物件
  const hudW = 285; // 右上角圓弧方框寬度
  const hudH = 265; // 右上角圓弧方框高度
  const hudX = width - hudW - 20; // 固定在整個場景的右上角
  const hudY = 20; // 距離視窗頂部 20 像素
  const r = 18; // 圓弧半徑 18 像素

  noStroke(); // 無邊框
  fill(15, 23, 42, 45); // 半透明深色陰影
  rect(hudX + 3, hudY + 5, hudW, hudH, r); // 繪製陰影圓弧方框

  stroke(125, 211, 252, 200); // 淡藍色外框線
  strokeWeight(2); // 邊框粗細 2 像素
  fill(255, 255, 255, 232); // 潔白微透明底色
  rect(hudX, hudY, hudW, hudH, r); // 使用 p5.js 繪製右上角圓弧方框

  noStroke(); // 無邊框
  fill(15, 23, 42); // 深炭灰色文字
  textFont('Microsoft JhengHei'); // 設定繁體中文字型
  textAlign(LEFT, CENTER); // 靠左垂直置中
  textSize(15); // 標題字體大小
  textStyle(BOLD); // 粗體
  text('玩家角色設定與即時資訊', hudX + 16, hudY + 25); // 繪製右上角方框標題

  stroke(226, 232, 240); // 分隔線顏色
  strokeWeight(1.5); // 分隔線粗細
  line(hudX + 14, hudY + 46, hudX + hudW - 14, hudY + 46); // 繪製分隔線

  noStroke(); // 無邊框
  textSize(13); // 內文字體大小
  textStyle(BOLD); // 粗體
  fill(51, 65, 85); // 深灰標籤顏色

  text('角色暱稱：', hudX + 16, hudY + 66); // 標籤
  fill(2, 132, 199); // 亮藍色強調暱稱
  text(cfg.nickname, hudX + 86, hudY + 66); // 顯示實際輸入的暱稱

  fill(51, 65, 85); // 標籤文字色
  text('上衣顏色：', hudX + 16, hudY + 92); // 上衣標籤
  fill(cfg.shirtColor); // 填入玩家選擇的上衣顏色
  stroke(148, 163, 184); // 色票細邊框
  strokeWeight(1); // 邊框粗細
  ellipse(hudX + 95, hudY + 92, 14, 14); // 繪製上衣顏色圓形色票
  noStroke(); // 取消邊框
  fill(71, 85, 105); // 色碼文字色
  textStyle(NORMAL); // 一般字重
  text(cfg.shirtColor.toUpperCase(), hudX + 108, hudY + 92); // 顯示色碼

  textStyle(BOLD); // 恢復粗體
  fill(51, 65, 85); // 標籤文字色
  text('頭髮顏色：', hudX + 16, hudY + 116); // 髮色標籤
  fill(cfg.hairColor); // 填入玩家選擇的頭髮顏色
  stroke(148, 163, 184); // 色票細邊框
  strokeWeight(1); // 邊框粗細
  ellipse(hudX + 95, hudY + 116, 14, 14); // 繪製髮色圓形色票
  noStroke(); // 取消邊框
  fill(71, 85, 105); // 色碼文字色
  textStyle(NORMAL); // 一般字重
  text(cfg.hairColor.toUpperCase(), hudX + 108, hudY + 116); // 顯示色碼

  textStyle(BOLD); // 粗體
  fill(51, 65, 85); // 標籤文字色
  text('穿戴配件：', hudX + 16, hudY + 140); // 配件標籤
  const gearList = []; // 建立穿戴清單陣列
  if (cfg.hasHat) gearList.push('遮陽帽'); // 若有戴帽加入清單
  if (cfg.hasBackpack) gearList.push('小背包'); // 若有背背包加入清單
  if (cfg.hasPet) gearList.push('小寵物'); // 若有帶寵物加入清單
  const gearText = gearList.length > 0 ? gearList.join('、') : '無配件'; // 組合配件文字
  textStyle(NORMAL); // 一般字重
  fill(15, 118, 110); // 青綠色顯示配件
  text(gearText, hudX + 86, hudY + 140); // 顯示穿戴配件結果

  stroke(226, 232, 240); // 分隔線顏色
  strokeWeight(1.5); // 分隔線粗細
  line(hudX + 14, hudY + 158, hudX + hudW - 14, hudY + 158); // 繪製分隔線

  noStroke(); // 無邊框
  textStyle(BOLD); // 粗體
  fill(51, 65, 85); // 深灰標籤色
  text('目前位置：', hudX + 16, hudY + 178); // 所在區域標籤
  textStyle(NORMAL); // 一般字重
  fill(30, 41, 59); // 深色文字
  text(getPlayerCurrentAreaName(), hudX + 86, hudY + 178); // 即時顯示玩家所在的平台或橋樑名稱

  textStyle(BOLD); // 粗體
  fill(51, 65, 85); // 標籤色
  text('即時座標：', hudX + 16, hudY + 202); // 座標標籤
  textStyle(NORMAL); // 一般字重
  fill(30, 41, 59); // 深色文字
  const coordStr = `X: ${playerObj.pos.x.toFixed(1)} , Z: ${playerObj.pos.z.toFixed(1)}`; // 格式化 X 與 Z 座標
  text(coordStr, hudX + 86, hudY + 202); // 即時顯示 3D 座標

  textStyle(BOLD); // 粗體
  fill(51, 65, 85); // 標籤色
  text('行動狀態：', hudX + 16, hudY + 226); // 行動狀態標籤
  textStyle(NORMAL); // 一般字重
  fill(playerObj.isMoving ? color(2, 132, 199) : color(22, 163, 74)); // 移動中顯示藍色，站立顯示綠色
  text(playerObj.isMoving ? '正在前往目標點...' : '站立待機中（點擊地面移動）', hudX + 86, hudY + 226); // 顯示即時移動狀態

  fill(100, 116, 139); // 淺灰藍小字
  textSize(11.5); // 輔助資訊字體大小
  const fovVal = threeCamera ? threeCamera.fov.toFixed(0) : 45; // 取得目前攝影機視角角度
  text(`攝影機視角: ${fovVal}°  ｜  縮放倍率: ${viewSize.toFixed(2)}x`, hudX + 16, hudY + 248); // 顯示即時攝影機參數
} // 結束右上角玩家資訊圓弧方框函式

// p5.js 滑鼠移動事件：游標上下移動時，讓攝影機視角（FOV）由 50 度平滑變化到 20 度
function mouseMoved() { // 開始定義滑鼠移動事件函式
  if (!gameStarted || activeStamp !== null) return; // 設定或答題視窗開啟時暫不改變視角
  if (threeCamera) { // 確認 Three.js 透視攝影機已初始化
    const newFov = constrain(map(mouseY, 0, windowHeight, 50, 20), 20, 50); // 將滑鼠 Y 座標線性映射為 50 度到 20 度
    threeCamera.fov = newFov; // 更新透視攝影機的視角
    threeCamera.updateProjectionMatrix(); // 重新計算攝影機投影矩陣
  } // 結束攝影機存在檢查
} // 結束滑鼠移動事件函式

// p5.js 滑鼠按下事件：紀錄按下瞬間的滑鼠位置
function mousePressed() { // 開始定義滑鼠按下事件函式
  if (!gameStarted || activeStamp !== null) return; // 尚未開始或正在答題時不觸發場景互動
  if (mouseButton === LEFT) { // 判斷是否按下滑鼠左鍵
    prevMouseX = mouseX; // 紀錄當前滑鼠 X 座標
    prevMouseY = mouseY; // 紀錄當前滑鼠 Y 座標
    pressMouseX = mouseX; // 紀錄按下瞬間 X 座標
    pressMouseY = mouseY; // 紀錄按下瞬間 Y 座標
    isDraggingCamera = false; // 重置拖曳狀態標記
  } // 結束左鍵判斷
} // 結束滑鼠按下事件函式

// p5.js 滑鼠拖曳事件：按住左鍵移動超過 5 像素時旋轉攝影機角度
function mouseDragged() { // 開始定義滑鼠拖曳事件函式
  if (!gameStarted || activeStamp !== null) return; // 尚未開始或正在答題時不觸發旋轉
  if (mouseButton === LEFT) { // 確認目前是按住滑鼠左鍵進行拖曳
    const moveDist = dist(pressMouseX, pressMouseY, mouseX, mouseY); // 計算與按下瞬間的位移距離
    if (moveDist > 5) { // 若滑鼠移動超過 5 像素，判定為「拖曳旋轉視角」
      isDraggingCamera = true; // 標記本次操作為拖曳旋轉
    } // 結束拖曳門檻判斷

    if (isDraggingCamera) { // 進入拖曳旋轉模式後更新攝影機角度
      const deltaX = mouseX - prevMouseX; // 計算滑鼠水平移動的像素差值
      const deltaY = mouseY - prevMouseY; // 計算滑鼠垂直移動的像素差值

      cameraYaw -= deltaX * 0.008; // 調整水平旋轉角度
      cameraPitch = constrain(cameraPitch + deltaY * 0.008, 0.15, Math.PI / 2 - 0.05); // 調整俯仰角度

      updateCameraPosition(); // 更新攝影機 3D 位置
    } // 結束攝影機角度更新

    prevMouseX = mouseX; // 更新前一次滑鼠 X 座標
    prevMouseY = mouseY; // 更新前一次滑鼠 Y 座標
  } // 結束左鍵拖曳判斷
} // 結束滑鼠拖曳事件函式

// p5.js 滑鼠放開事件：若未拖曳旋轉且未點到左右上角方框，則移動玩家至點擊位置
function mouseReleased() { // 開始定義滑鼠放開事件函式
  if (!gameStarted || activeStamp !== null) return; // 尚未開始或正在答題時不觸發移動
  if (mouseButton === LEFT && !isDraggingCamera) { // 確認是左鍵放開且未發生畫面拖曳
    // 檢查是否點擊在左上角進度方框或右上角資訊方框範圍內，若是則不觸發地面移動
    const isClickOnTopLeft = (mouseX >= 20 && mouseX <= 305 && mouseY >= 20 && mouseY <= 148); // 左上角進度框範圍
    const isClickOnTopRight = (mouseX >= width - 305 && mouseX <= width - 20 && mouseY >= 20 && mouseY <= 285); // 右上角資訊框範圍

    if (!isClickOnTopLeft && !isClickOnTopRight) { // 若點擊在 3D 場景中而非 UI 方框上
      handleSceneClick(mouseX, mouseY); // 呼叫 scene.js 發射射線並移動玩家至點擊位置
    } // 結束 UI 方框防誤觸判斷
  } // 結束純點擊判斷
  isDraggingCamera = false; // 重置拖曳狀態
} // 結束滑鼠放開事件函式

// p5.js 滑鼠滾輪事件：滾動滾輪改變 viewSize 進行場景縮放
function mouseWheel(event) { // 開始定義滑鼠滾輪事件函式
  if (!gameStarted || activeStamp !== null) return; // 尚未開始或正在答題時不縮放
  viewSize = constrain(viewSize - event.delta * 0.001, 0.4, 3.0); // 計算並限制新的 viewSize 縮放倍率
  updateCameraPosition(); // 根據新的 viewSize 更新攝影機距離
  return false; // 回傳 false 阻止瀏覽器預設的網頁捲動行為
} // 結束滑鼠滾輪事件函式

// p5.js 視窗大小改變事件：當瀏覽器視窗縮放時同步調整 3D 畫面、2D UI 畫布與方框排版
function windowResized() { // 開始定義視窗縮放事件函式
  resizeCanvas(windowWidth, windowHeight); // 同步調整 p5.js 2D UI 畫布尺寸
  layoutAllWidgets(); // 重新置中所有彈窗與對齊左右上角方框

  if (threeCamera && renderer) { // 確認攝影機與渲染器皆已建立
    threeCamera.aspect = window.innerWidth / window.innerHeight; // 更新攝影機的長寬比
    threeCamera.updateProjectionMatrix(); // 更新攝影機投影矩陣
    renderer.setSize(window.innerWidth, window.innerHeight); // 同步調整 WebGL 渲染器的畫布尺寸
  } // 結束狀態確認
} // 結束視窗縮放事件函式
