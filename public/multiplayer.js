// 多人連線模組：保留原有浮島、題目與角色設定。
(() => {
  const endpoint = new URLSearchParams(location.search).get('server') || location.origin; // 支援外部伺服器網址
  const panel = document.createElement('section'); // 建立多人操作面板
  panel.id='network-panel'; // 設定面板識別名稱
  panel.innerHTML='<details open><summary>多人遊戲</summary><div id="net-status">連線中…</div><strong>排行榜</strong><ol id="net-rank"></ol><strong>班級聊天室</strong><div id="net-chat" role="log"></div><form id="net-form"><input id="net-text" maxlength="120" placeholder="輸入友善訊息" aria-label="聊天訊息"><button>送出</button></form><button id="net-reset">教師重開一局</button></details>'; // 建立排行榜和聊天室
  document.body.appendChild(panel); // 加入畫面
  const $=id=>document.getElementById(id); // 簡化元件查詢
  if(typeof io!=='function'){$('net-status').textContent='連線函式庫未載入，可繼續單人遊戲';return;} // 網路模組缺失時保留單人模式
  const socket=io(endpoint); // 建立 Socket.IO 連線
  const remote=new Map(); // 保存其他玩家模型
  const attempted=new Set(), firstCorrect=new Set(); // 保存各題首次作答狀態
  let joined=false, round=null; // 追蹤加入狀態與局次
  const removeRemote=id=>{const item=remote.get(id);if(!item)return;scene.remove(item.mesh);const disposed=new Set();item.mesh.traverse(o=>{if(o.geometry&&!disposed.has(o.geometry)){o.geometry.dispose();disposed.add(o.geometry);}for(const m of (Array.isArray(o.material)?o.material:[o.material])){if(m&&!disposed.has(m)){if(m.map)m.map.dispose();m.dispose();disposed.add(m);}}});remote.delete(id);}; // 清除離線角色及渲染資源
  const resetLocal=()=>{attempted.clear();firstCorrect.clear();if(typeof stampSpots==='undefined')return;for(const s of stampSpots){s.solved=false;s.cooldown=false;s.hollowMesh.visible=true;s.solidMesh.visible=false;}if(typeof closeMathQuizModal==='function'&&activeStamp)closeMathQuizModal();celebrationDismissed=false;if(closeCelebrationBtn)closeCelebrationBtn.hide();$('net-chat').replaceChildren();}; // 清空本機集章及聊天
  const join=()=>{if(socket.connected&&playerObj){const c=playerObj.config;socket.emit('join',{nickname:c.nickname,character:c});}}; // 傳送角色資訊
  const progress=()=>{if(joined)socket.emit('progress',{correct:getStampProgressInfo().solvedCount,firstCorrect:firstCorrect.size});}; // 傳送本機答題進度
  socket.on('connect',()=>{$('net-status').textContent='已連線，請開始遊戲';join();}); // 連線或重新連線
  socket.on('disconnect',()=>{joined=false;$('net-status').textContent='連線中斷，正在重連';for(const id of remote.keys())removeRemote(id);}); // 離線清理
  socket.on('joined',data=>{if(round!==null&&round!==data.round)resetLocal();round=data.round;joined=true;$('net-status').textContent='已加入多人遊戲';progress();}); // 確認加入
  socket.on('players',list=>{if(!scene)return;const seen=new Set();for(const p of list){if(p.id===socket.id)continue;seen.add(p.id);const signature=JSON.stringify([p.nickname,p.character]);let item=remote.get(p.id);if(!item||item.signature!==signature){removeRemote(p.id);const mesh=createChibiCharacter({nickname:p.nickname,...p.character});mesh.position.set(p.x,0,p.z);item={mesh,signature,target:new THREE.Vector3(p.x,0,p.z),dir:p.dir};remote.set(p.id,item);}item.target.set(p.x,0,p.z);item.dir=p.dir;}for(const id of remote.keys())if(!seen.has(id))removeRemote(id);$('net-status').textContent=joined?`已加入｜線上 ${list.length} 人`:'已連線，請開始遊戲';}); // 接收玩家位置
  socket.on('rank',list=>{$('net-rank').replaceChildren();for(const p of list.slice(0,20)){const li=document.createElement('li');li.textContent=`${p.nickname}：${p.correct}/5（首次 ${p.firstCorrect}）${p.seconds===null?'':`｜${p.seconds.toFixed(1)} 秒`}`;$('net-rank').append(li);}}); // 安全顯示排行榜
  socket.on('chat',p=>{const line=document.createElement('div');line.textContent=`${p.nickname}：${p.text}`;const log=$('net-chat');log.append(line);while(log.children.length>50)log.firstChild.remove();log.scrollTop=log.scrollHeight;}); // 使用純文字呈現訊息
  socket.on('reset',data=>{round=data.round;joined=false;resetLocal();for(const id of remote.keys())removeRemote(id);if(playerObj){playerObj.pos.set(-10.5,0,-7.5);playerObj.targetPos.copy(playerObj.pos);playerObj.mesh.position.copy(playerObj.pos);playerObj.isMoving=false;}join();}); // 教師重置後重新加入
  $('net-form').addEventListener('submit',e=>{e.preventDefault();const input=$('net-text');if(joined&&input.value.trim()){socket.emit('chat',{text:input.value});input.value='';}}); // 送出聊天室訊息
  $('net-reset').addEventListener('click',()=>{const key=prompt('請輸入教師密碼');if(key!==null)socket.timeout(3000).emit('reset',{key},(err,r)=>alert(!err&&r?.ok?'已重開一局':'重置失敗：請確認密碼及連線'));}); // 教師密碼驗證
  for(const type of ['pointerdown','mousedown','mouseup','click','wheel','touchstart','touchend'])panel.addEventListener(type,e=>e.stopPropagation()); // 操作聊天室時避免觸發地圖移動
  const originalSpawn=spawnPlayer; // 保存既有角色生成函式
  spawnPlayer=function(config){originalSpawn(config);join();}; // 角色生成後加入伺服器
  const originalAnswer=onSelectQuizOption; // 保存既有答題函式
  onSelectQuizOption=function(index){const spot=activeStamp;if(spot&&quizFeedbackState!=='correct'){if(!attempted.has(spot)&&index===spot.correctIndex)firstCorrect.add(spot);attempted.add(spot);}originalAnswer(index);progress();}; // 記錄首次答對題數
  const originalRender=renderThreeScene; // 保存原本渲染函式
  renderThreeScene=function(){for(const item of remote.values()){item.mesh.position.lerp(item.target,0.22);const diff=Math.atan2(Math.sin(item.dir-item.mesh.rotation.y),Math.cos(item.dir-item.mesh.rotation.y));item.mesh.rotation.y+=diff*0.25;}originalRender();}; // 平滑其他玩家移動
  setInterval(()=>{if(joined&&playerObj&&gameStarted){const p=playerObj.pos;socket.volatile.emit('move',{x:p.x,z:p.z,dir:Math.atan2(Math.sin(playerObj.mesh.rotation.y),Math.cos(playerObj.mesh.rotation.y))});}},100); // 每零點一秒上傳位置
})(); // 結束多人模組
