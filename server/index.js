require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');
const cors = require('cors');
const crypto = require('crypto');

const { pool, initDb } = require('./db');
const { ELEMENTS, DEFAULT_Z } = require('./elements');
const { isCorrect } = require('./distribution');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*', methods: ['GET', 'POST'] },
  transports: ['polling', 'websocket'],
  allowEIO3: true,
  pingTimeout: 60000,
  pingInterval: 25000
});

app.use(cors());
app.use(express.json());

const QUESTION_DURATION = 45;

function generateCode() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

function generateAdminToken() {
  return crypto.randomBytes(32).toString('hex');
}

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function buildQuestions(zList) {
  const selected = ELEMENTS.filter(el => zList.includes(el.z));
  return shuffle(selected).map(el => ({
    z: el.z, symbol: el.symbol, name_ar: el.ar, name_en: el.en, answer: el.answer
  }));
}

function calculatePoints(isCorrectAnswer, timeLeft) {
  if (!isCorrectAnswer) return 0;
  const basePoints = 100;
  const timeBonus = Math.round((timeLeft / QUESTION_DURATION) * 50);
  return basePoints + timeBonus;
}

const adminSockets = new Map();   
const roomTimers = new Map();     
const roomQuestions = new Map();  
const submittedAnswers = new Map(); 

async function verifyAdmin(req, res, next) {
  try {
    const token = req.headers['x-admin-token'];
    if (!token) return res.status(401).json({ error: 'admin_token_required' });

    const roomId = req.params.roomId;
    if (!roomId) return res.status(400).json({ error: 'room_id_required' });

    const { rows } = await pool.query('SELECT admin_token FROM rooms WHERE id = $1', [roomId]);
    if (rows.length === 0) return res.status(404).json({ error: 'room_not_found' });

    const stored = rows[0].admin_token;
    if (!stored) return res.status(403).json({ error: 'room_missing_token' });

    const a = Buffer.from(token);
    const b = Buffer.from(stored);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      return res.status(403).json({ error: 'invalid_admin_token' });
    }

    next();
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'server_error' });
  }
}

app.get('/api/elements', (req, res) => {
  res.json(ELEMENTS.map(e => ({ z: e.z, symbol: e.symbol, ar: e.ar, en: e.en })));
});

app.get('/api/default-selection', (req, res) => {
  res.json({ zList: DEFAULT_Z });
});

app.post('/api/room/create', async (req, res) => {
  try {
    const { zList } = req.body;
    if (!Array.isArray(zList) || zList.length === 0) {
      return res.status(400).json({ error: 'no_elements_selected' });
    }

    const questions = buildQuestions(zList);
    let code;
    for (let i = 0; i < 10; i++) {
      const candidate = generateCode();
      const exists = await pool.query('SELECT 1 FROM rooms WHERE code = $1', [candidate]);
      if (exists.rows.length === 0) { code = candidate; break; }
    }
    if (!code) return res.status(500).json({ error: 'code_gen_failed' });

    const adminToken = generateAdminToken();
    const { rows } = await pool.query(
      `INSERT INTO rooms (code, status, questions, current_question, admin_token) VALUES ($1, 'waiting', $2, 0, $3) RETURNING id, code`,
      [code, JSON.stringify(questions), adminToken]
    );
    
    const room = rows[0];
    roomQuestions.set(room.id, questions);
    submittedAnswers.set(room.id, new Map());

    res.json({ ok: true, roomId: room.id, code: room.code, adminToken });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'server_error' });
  }
});

app.post('/api/room/:roomId/start', verifyAdmin, async (req, res) => {
  try {
    const { roomId } = req.params;
    const { rows } = await pool.query('SELECT questions FROM rooms WHERE id = $1', [roomId]);
    if (rows.length === 0) return res.status(404).json({ error: 'room_not_found' });
    
    const questions = rows[0].questions;
    roomQuestions.set(parseInt(roomId), questions);
    if (!submittedAnswers.has(parseInt(roomId))) submittedAnswers.set(parseInt(roomId), new Map());

    await pool.query(
      `UPDATE rooms SET status = 'active', current_question = 0, question_started_at = NOW() WHERE id = $1`, 
      [roomId]
    );

    sendQuestion(parseInt(roomId), 0);
    startQuestionTimer(parseInt(roomId), 0);

    res.json({ ok: true });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'server_error' });
  }
});

app.get('/api/room/:roomId/status', async (req, res) => {
  try {
    const { roomId } = req.params;
    const { rows } = await pool.query(
      'SELECT current_question, questions, status, question_started_at FROM rooms WHERE id = $1',
      [roomId]
    );
    if (rows.length === 0) return res.status(404).json({ ok: false });

    const room = rows[0];
    if (room.status !== 'active') return res.json({ ok: false, status: room.status });

    const questions = room.questions;
    const cur = room.current_question;
    const q = questions[cur];

    const elapsed = Math.floor((Date.now() - new Date(room.question_started_at).getTime()) / 1000);
    const timeLeft = Math.max(0, QUESTION_DURATION - elapsed);

    const { rows: students } = await pool.query('SELECT id, name, score FROM students WHERE room_id = $1 ORDER BY joined_at', [roomId]);
    const { rows: answers } = await pool.query(
      `SELECT a.student_id, a.is_correct FROM answers a JOIN students s ON s.id = a.student_id WHERE s.room_id = $1 AND a.question_index = $2`,
      [roomId, cur]
    );
    const ansMap = new Map(answers.map(a => [a.student_id, a.is_correct]));
    const waiting = [], correct = [], wrong = [];
    for (const s of students) {
      if (!ansMap.has(s.id)) waiting.push(s);
      else if (ansMap.get(s.id)) correct.push(s);
      else wrong.push(s);
    }

    res.json({
      ok: true,
      status: 'active',
      currentQuestion: {
        index: cur, total: questions.length,
        z: q.z, symbol: q.symbol, name_ar: q.name_ar, name_en: q.name_en,
        answer: q.answer, duration: QUESTION_DURATION
      },
      timeLeft,
      liveStatus: { waiting, correct, wrong }
    });
  } catch (e) {
    res.status(500).json({ ok: false });
  }
});

app.post('/api/room/:roomId/forceNext', verifyAdmin, async (req, res) => {
  try {
    await advanceQuestion(req.params.roomId, true);
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: 'server_error' });
  }
});

app.post('/api/room/:roomId/end', verifyAdmin, async (req, res) => {
  try {
    clearTimer(req.params.roomId);
    await pool.query("UPDATE rooms SET status = 'ended' WHERE id = $1", [req.params.roomId]);
    const results = await getResults(req.params.roomId);
    io.to(`room:${req.params.roomId}`).emit('quiz:ended', { results });
    io.to(`admin:${req.params.roomId}`).emit('quiz:ended', { results });
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: 'server_error' });
  }
});

app.get('/api/room/:roomId/students', async (req, res) => {
  try {
    const { rows } = await pool.query('SELECT id, name, score FROM students WHERE room_id = $1 ORDER BY joined_at', [req.params.roomId]);
    res.json({ ok: true, students: rows });
  } catch (e) {
    res.status(500).json({ error: 'server_error' });
  }
});

app.post('/api/student/join', async (req, res) => {
  try {
    const { code, name } = req.body;
    if (!name || !name.trim()) return res.status(400).json({ error: 'name_required' });

    const { rows: roomRows } = await pool.query('SELECT id, status FROM rooms WHERE code = $1', [code]);
    if (roomRows.length === 0) return res.status(404).json({ error: 'room_not_found' });
    const room = roomRows[0];

    if (room.status === 'ended') return res.status(400).json({ error: 'room_ended' });

    const { rows: exist } = await pool.query('SELECT id FROM students WHERE room_id = $1 AND LOWER(name) = LOWER($2)', [room.id, name.trim()]);
    if (exist.length > 0) return res.status(400).json({ error: 'name_taken' });

    const { rows: inserted } = await pool.query(
      `INSERT INTO students (room_id, name) VALUES ($1, $2) RETURNING id, name, score`,
      [room.id, name.trim()]
    );
    const student = inserted[0];

    res.json({ ok: true, studentId: student.id, roomId: room.id, name: student.name });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'server_error' });
  }
});

app.get('/api/student/:studentId/status', async (req, res) => {
  try {
    const { studentId } = req.params;
    const { rows: studentRows } = await pool.query('SELECT room_id FROM students WHERE id = $1', [studentId]);
    if (studentRows.length === 0) return res.status(404).json({ ok: false });
    const roomId = studentRows[0].room_id;

    const { rows: roomRows } = await pool.query('SELECT current_question, questions, status, question_started_at FROM rooms WHERE id = $1', [roomId]);
    if (roomRows.length === 0) return res.status(404).json({ ok: false });

    const room = roomRows[0];
    if (room.status !== 'active') return res.json({ ok: false, status: room.status });

    const questions = room.questions;
    const cur = room.current_question;
    const q = questions[cur];

    const elapsed = Math.floor((Date.now() - new Date(room.question_started_at).getTime()) / 1000);
    const timeLeft = Math.max(0, QUESTION_DURATION - elapsed);

    const { rows: ansRows } = await pool.query('SELECT answer, is_correct FROM answers WHERE student_id = $1 AND question_index = $2', [studentId, cur]);
    const hasAnswered = ansRows.length > 0;
    const answerResult = hasAnswered ? { answer: ansRows[0].answer, isCorrect: ansRows[0].is_correct } : null;

    res.json({
      ok: true,
      status: 'active',
      currentQuestion: {
        index: cur, total: questions.length,
        z: q.z, symbol: q.symbol,
        name_ar: q.name_ar, name_en: q.name_en,
        duration: QUESTION_DURATION
      },
      timeLeft,
      hasAnswered,
      answerResult
    });
  } catch (e) {
    res.status(500).json({ ok: false });
  }
});

app.post('/api/student/:studentId/answer', async (req, res) => {
  try {
    const { studentId } = req.params;
    const { questionIndex, answer } = req.body;

    const { rows: studentRows } = await pool.query('SELECT room_id FROM students WHERE id = $1', [studentId]);
    if (studentRows.length === 0) return res.status(404).json({ ok: false });
    const roomId = studentRows[0].room_id;

    const { rows: roomRows } = await pool.query('SELECT questions, question_started_at FROM rooms WHERE id = $1', [roomId]);
    const questions = roomRows[0].questions;
    const startedAt = roomRows[0].question_started_at;
    const correctAnswer = questions[questionIndex].answer;

    const correct = isCorrect(answer, correctAnswer);
    const elapsed = Math.floor((Date.now() - new Date(startedAt).getTime()) / 1000);
    const timeLeft = Math.max(0, QUESTION_DURATION - elapsed);
    const points = calculatePoints(correct, timeLeft);

    await pool.query(
      `INSERT INTO answers (student_id, question_index, answer, is_correct) VALUES ($1, $2, $3, $4) ON CONFLICT DO NOTHING`,
      [studentId, questionIndex, answer, correct]
    );

    if (points > 0) {
      await pool.query('UPDATE students SET score = score + $1 WHERE id = $2', [points, studentId]);
    }

    res.json({ ok: true, isCorrect: correct, pointsEarned: points });
  } catch (e) {
    res.status(500).json({ error: 'server_error' });
  }
});

app.get('/api/room/:code', async (req, res) => {
  try {
    const { rows } = await pool.query('SELECT id, code, status, current_question FROM rooms WHERE code = $1', [req.params.code]);
    if (rows.length === 0) return res.status(404).json({ error: 'room_not_found' });
    res.json(rows[0]);
  } catch (e) {
    res.status(500).json({ error: 'server_error' });
  }
});

io.on('connection', (socket) => {
  socket.on('student:join', async ({ code, name }, cb) => {
    try {
      if (!name || !name.trim()) return cb({ ok: false, error: 'name_required' });
      const { rows: roomRows } = await pool.query('SELECT id, status FROM rooms WHERE code = $1', [code]);
      if (roomRows.length === 0) return cb({ ok: false, error: 'room_not_found' });
      const room = roomRows[0];

      const { rows: exist } = await pool.query('SELECT id FROM students WHERE room_id = $1 AND LOWER(name) = LOWER($2)', [room.id, name.trim()]);
      if (exist.length > 0) return cb({ ok: false, error: 'name_taken' });

      const { rows: inserted } = await pool.query(`INSERT INTO students (room_id, name, socket_id) VALUES ($1, $2, $3) RETURNING id, name, score`, [room.id, name.trim(), socket.id]);
      const student = inserted[0];

      socket.join(`room:${room.id}`);
      socket.data.studentId = student.id;
      socket.data.roomId = room.id;

      const adminSockId = adminSockets.get(room.id);
      if (adminSockId) io.to(adminSockId).emit('admin:studentJoined', { id: student.id, name: student.name, score: student.score });

      cb({ ok: true, studentId: student.id, roomId: room.id, status: room.status });
    } catch (e) {
      cb({ ok: false, error: 'server_error' });
    }
  });

  socket.on('student:submitAnswer', async ({ roomId, questionIndex, answer }, cb) => {
    try {
      const studentId = socket.data.studentId;
      if (!studentId) return cb({ ok: false, error: 'not_joined' });

      const roomMap = submittedAnswers.get(roomId) || new Map();
      if (!roomMap.has(studentId)) roomMap.set(studentId, new Set());
      const set = roomMap.get(studentId);
      if (set.has(questionIndex)) return cb({ ok: false, error: 'already_answered' });

      const questions = roomQuestions.get(roomId);
      if (!questions || !questions[questionIndex]) return cb({ ok: false, error: 'invalid_question' });

      const { rows: roomRows } = await pool.query('SELECT question_started_at FROM rooms WHERE id = $1', [roomId]);
      const startedAt = roomRows[0]?.question_started_at;

      const correct = isCorrect(answer, questions[questionIndex].answer);
      const elapsed = Math.floor((Date.now() - new Date(startedAt).getTime()) / 1000);
      const timeLeft = Math.max(0, QUESTION_DURATION - elapsed);
      const points = calculatePoints(correct, timeLeft);

      await pool.query(`INSERT INTO answers (student_id, question_index, answer, is_correct) VALUES ($1, $2, $3, $4) ON CONFLICT DO NOTHING`, [studentId, questionIndex, answer || '', correct]);
      if (points > 0) await pool.query('UPDATE students SET score = score + $1 WHERE id = $2', [points, studentId]);
      
      set.add(questionIndex);
      submittedAnswers.set(roomId, roomMap);

      const { rows: sRows } = await pool.query('SELECT name, score FROM students WHERE id = $1', [studentId]);
      const adminSockId = adminSockets.get(roomId);
      if (adminSockId) io.to(adminSockId).emit('admin:answerSubmitted', { studentId, name: sRows[0]?.name || '', questionIndex, isCorrect: correct, answer: answer || '' });
      
      cb({ ok: true, isCorrect: correct, pointsEarned: points });
    } catch (e) {
      cb({ ok: false, error: 'server_error' });
    }
  });
});

function clearTimer(roomId) {
  const t = roomTimers.get(roomId);
  if (t) { clearTimeout(t); roomTimers.delete(roomId); }
}

function startQuestionTimer(roomId, questionIndex) {
  clearTimer(roomId);
  const t = setTimeout(() => { advanceQuestion(roomId, false); }, QUESTION_DURATION * 1000);
  roomTimers.set(roomId, t);
}

async function sendQuestion(roomId, index) {
  const questions = roomQuestions.get(roomId);
  if (!questions || !questions[index]) return;
  const q = questions[index];
  const publicQ = { index, total: questions.length, z: q.z, symbol: q.symbol, name_ar: q.name_ar, name_en: q.name_en, duration: QUESTION_DURATION };
  
  io.to(`room:${roomId}`).emit('quiz:question', publicQ);
  io.to(`admin:${roomId}`).emit('admin:question', { ...publicQ, answer: q.answer });
}

async function advanceQuestion(roomId, forced) {
  clearTimer(roomId);
  try {
    const { rows } = await pool.query('SELECT current_question, questions FROM rooms WHERE id = $1', [roomId]);
    if (rows.length === 0) return;
    const cur = rows[0].current_question;
    const questions = roomQuestions.get(roomId) || rows[0].questions;
    const next = cur + 1;

    io.to(`admin:${roomId}`).emit('admin:questionClosed', { questionIndex: cur, forced: !!forced });

    const results = await getResults(roomId);

    if (next >= questions.length) {
      await pool.query("UPDATE rooms SET status = 'ended' WHERE id = $1", [roomId]);
      io.to(`room:${roomId}`).emit('quiz:ended', { results });
      io.to(`admin:${roomId}`).emit('quiz:ended', { results });
      return;
    }

    // إرسال حدث شاشة الترتيب للجميع
    io.to(`room:${roomId}`).emit('quiz:roundEnded', { results });
    io.to(`admin:${roomId}`).emit('quiz:roundEnded', { results });

    // الانتظار 5 ثوانٍ قبل السؤال التالي
    setTimeout(async () => {
      try {
        await pool.query(`UPDATE rooms SET current_question = $1, question_started_at = NOW() WHERE id = $2`, [next, roomId]);
        sendQuestion(roomId, next);
        startQuestionTimer(roomId, next);
      } catch (err) {
        console.error(err);
      }
    }, 5000); 

  } catch (e) {
    console.error(e);
  }
}

async function getResults(roomId) {
  const { rows } = await pool.query(`SELECT id, name, score FROM students WHERE room_id = $1 ORDER BY score DESC, name ASC`, [roomId]);
  return rows;
}

const clientDist = path.join(__dirname, '..', 'client', 'dist');
app.use(express.static(clientDist));
app.get('*', (req, res) => {
  if (req.path.startsWith('/api')) return res.status(404).json({ error: 'not_found' });
  res.sendFile(path.join(clientDist, 'index.html'));
});

const PORT = process.env.PORT || 3000;
initDb().then(() => {
  server.listen(PORT, () => console.log(`⚡ Running on port ${PORT}`));
}).catch(err => {
  console.error('❌ DB init failed:', err);
  process.exit(1);
});
