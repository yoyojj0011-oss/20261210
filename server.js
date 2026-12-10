const express = require('express'); // 載入網頁伺服器
const http = require('node:http'); // 使用 Node.js 內建 HTTP 模組
const path = require('node:path'); // 處理資料夾路徑
const { Server } = require('socket.io'); // 載入即時連線功能
const app = express(); // 建立 Express 應用程式
const server = http.createServer(app); // 共用 HTTP 伺服器
const origins = (process.env.ALLOW_ORIGIN || '').split(',').map(s => s.trim()).filter(Boolean); // 允許的跨域來源
const allowed = (origin, req) => !origin || origins.includes(origin) || origin === `http://${req.headers.host}` || origin === `https://${req.headers.host}`; // 驗證來源
const io = new Server(server, { cors: { origin: origins }, allowRequest: (req, cb) => cb(null, allowed(req.headers.origin, req)), maxHttpBufferSize: 16384 }); // 限制來源與封包大小
app.use(express.static(path.join(__dirname, 'public'))); // 提供遊戲網頁
const players = new Map(); // 記憶體中的線上玩家
const results = new Map(); // 記憶體中的本局排行紀錄
const teacherKey = process.env.TEACHER_KEY || ''; // 未設定密碼則停用重置
let round = 1; // 局次編號
const clean = (v, n) => typeof v === 'string' ? Array.from(v.replace(/[\x00-\x1f\x7f]/g, '').trim()).slice(0,n).join('') : ''; // 清理並限制字數
const num = (v,min,max) => typeof v === 'number' && Number.isFinite(v) && v >= min && v <= max; // 檢查數值範圍
const color = (v, fallback) => typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v) ? v : fallback; // 驗證顏色色碼
const rank = () => [...results.values()].sort((a,b) => b.correct-a.correct || b.firstCorrect-a.firstCorrect || (a.finish ?? Infinity)-(b.finish ?? Infinity) || a.firstAnswer-b.firstAnswer || a.start-b.start).map((p,i) => ({rank:i+1,nickname:p.nickname,correct:p.correct,firstCorrect:p.firstCorrect,seconds:p.finish === null ? null : (p.finish-p.start)/1000})); // 排序並計算完成秒數
const publishRank = () => io.emit('rank',rank()); // 廣播最新排行榜
io.on('connection', socket => { // 處理新連線
  let lastMove=0, lastChat=0; // 限制事件頻率
  socket.emit('rank',rank()); // 傳送目前排行
  socket.on('join', data => { // 處理玩家加入或更新外觀
    if (!data || typeof data !== 'object') return; // 拒絕無效資料
    const nickname=clean(data.nickname,12); // 限制暱稱最多十二字
    if (!nickname) return; // 拒絕空白暱稱
    const character = {shirtColor:color(data.character?.shirtColor,'#ff6b6b'),hairColor:color(data.character?.hairColor,'#3b2f2f'),hasHat:data.character?.hasHat===true,hasBackpack:data.character?.hasBackpack===true,hasPet:data.character?.hasPet===true}; // 驗證角色設定
    const old=players.get(socket.id); // 查詢現有玩家
    players.set(socket.id,{id:socket.id,nickname,character,x:old?.x ?? -10.5,z:old?.z ?? -7.5,dir:old?.dir ?? 0}); // 記錄玩家位置
    if (!results.has(socket.id)) results.set(socket.id,{nickname,correct:0,firstCorrect:0,firstAnswer:Infinity,start:Date.now(),finish:null}); // 初始化本局成績
    results.get(socket.id).nickname=nickname; // 更新排行暱稱
    socket.emit('joined',{id:socket.id,round}); // 通知加入成功
    publishRank(); // 更新排行榜
  }); // 結束加入事件
  socket.on('move', data => { // 處理位置同步
    const p=players.get(socket.id); // 取得目前玩家
    if (!p || !data || !num(data.x,-17,17) || !num(data.z,-14,18) || !num(data.dir,-Math.PI*2,Math.PI*2) || Date.now()-lastMove<45) return; // 驗證範圍與頻率
    lastMove=Date.now(); // 更新最後移動時間
    Object.assign(p,{x:data.x,z:data.z,dir:data.dir}); // 更新位置與朝向
  }); // 結束移動事件
  socket.on('progress', data => { // 接收答對題數與首次答對題數
    const p=results.get(socket.id); // 查詢本局紀錄
    if (!players.has(socket.id) || !p || !data || !Number.isInteger(data.correct) || !Number.isInteger(data.firstCorrect) || data.correct<p.correct || data.correct>5 || data.firstCorrect<p.firstCorrect || data.firstCorrect>data.correct || data.firstCorrect-p.firstCorrect>data.correct-p.correct) return; // 驗證進度範圍
    if (data.correct===p.correct) return; // 忽略重複進度
    if (p.firstAnswer===Infinity) p.firstAnswer=Date.now(); // 使用伺服器時間紀錄首次答對
    p.correct=data.correct; p.firstCorrect=data.firstCorrect; // 儲存答題進度
    if (p.correct===5 && p.finish===null) p.finish=Date.now(); // 使用伺服器時間記錄完成
    publishRank(); // 廣播排名
  }); // 結束進度事件
  socket.on('chat', data => { // 處理聊天室訊息
    const p=players.get(socket.id); // 僅允許已加入的玩家發言
    const text=clean(data?.text,120); // 限制訊息長度
    if (!p || !text || Date.now()-lastChat<800) return; // 防止快速洗版
    lastChat=Date.now(); // 更新發言時間
    io.emit('chat',{nickname:p.nickname,text,time:Date.now()}); // 廣播純文字訊息
  }); // 結束聊天室事件
  socket.on('reset',(data,ack) => { // 教師要求重開一局
    const reply=typeof ack==='function'?ack:()=>{}; // 安全回覆處理
    if (!teacherKey || data?.key!==teacherKey) return reply({ok:false}); // 驗證教師密碼
    round++; results.clear(); players.clear(); // 清空本局資料
    io.emit('reset',{round}); publishRank(); reply({ok:true}); // 通知全部玩家重新開始
  }); // 結束重置事件
  socket.on('disconnect',()=>{players.delete(socket.id);publishRank();}); // 離線移除角色但保留本局成績
}); // 結束連線處理
setInterval(()=>io.emit('players',[...players.values()]),100); // 每零點一秒廣播所有玩家位置
const port=Number(process.env.PORT || 3000); // 預設連接埠三千
server.listen(port,'0.0.0.0',()=>console.log(`遊戲伺服器：http://localhost:${port}`)); // 啟動多人遊戲伺服器
