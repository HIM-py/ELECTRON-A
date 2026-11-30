require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');
const cors = require('cors');

const { pool, initDb } = require('./db');
const { ELEMENTS, DEFAULT_Z } = require('./elements');
const { isCorrect } = require('./distribution');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*', methods: ['GET', 'POST'] }
});

app.use(cors());
app.use(express.json());

const QUESTION_DURATION = 45; // ثانية

// ============ Helpers ============

function generateCode() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// يبني مصفوفة الأسئلة من قائمة Z المختارة
function buildQuestions(zList) {
  const selected = ELEMENTS.filter(el => zList.includes(el.z));
  return shuffle(selected).map(el => ({
    z: el.z,
    symbol: el.symbol,
    name_ar: el.ar,
    name_en: el.en,
    answer: el.answer
  }));
}

// ============ REST Routes ============

// كل العناصر (للعرض بالجدول الدوري)
app.get('/api/elements', (req, res) => {
  res.json(ELEMENTS.map(e => ({
    z: e.z, symbol: e.symbol, ar: e.ar, en: e.en
  })));
});

app.get('/api/default-selection', (req, res) => {
  res.json({ zList: DEFAULT_Z });
});

// معلومات روم عامة (للطالب)
app.get('/api/room/:code', async (req, res) => {
  try {
    const { rows } = await pool.query(
      'SELECT id, code, status, current_question FROM rooms WHERE code = $1',
      [req.params.code]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'room_not_found' });
    res.json(rows[0]);
  } catch (e) {
    res.status(500).json({ error: 'server_error' });
  }
});

// ============ Socket.io ============

// خرائط مؤقتة بالذاكرة
const adminSockets = new Map();   // roomId -> admin socketId
const roomTimers = new Map();     // roomId -> timeoutId
const roomQuestions = new Map();  // roomId -> questions array (كاش)
const submittedAnswers = new Map(); // roomId -> Map(studentId -> Set(questionIndex))

io.on('connection', (socket) => {
  console.log('🔌 connected:', socket.id);

  // ---------- مشرف: إنشاء روم ----------
  socket.on('admin:createRoom', async ({ zList }, cb) => {
    try {
      if (!Array.isArray(zList) || zList.length === 0) {
        return cb({ ok: false, error: 'no_elements_selected' });
      }
      const questions = buildQuestions(zList);
      if (questions.length === 0) {
        return cb({ ok: false, error: 'no_valid_elements' });
      }

      let code;
      for (let i = 0; i < 10; i++) {
        const candidate = generateCode();
        const exists = await pool.query('SELECT 1 FROM rooms WHERE code = $1', [candidate]);
        if (exists.rows.length === 0) { code = candidate; break; }
      }
      if (!code) return cb({ ok: false, error: 'code_gen_failed' });

      const { rows } = await pool.query(
        `INSERT INTO rooms (code, status, questions, current_question)
         VALUES ($1, 'waiting', $2, 0) RETURNING id, code`,
        [code, JSON.stringify(questions)]
      );
      const room = rows[0];

      adminSockets.set(room.id, socket.id);
      roomQuestions.set(room.id, questions);
      submittedAnswers.set(room.id, new Map());

      socket.join(`admin:${room.id}`);

      cb({ ok: true, roomId: room.id, code: room.code, questionCount: questions.length });
    } catch (e) {
      console.error('createRoom error:', e);
      cb({ ok: false, error: 'server_error' });
    }
  });

  // ---------- مشرف: تحديث قائمة الطلاب ----------
  socket.on('admin:getStudents', async ({ roomId }, cb) => {
    try {
      const { rows } = await pool.query(
        'SELECT id, name, score FROM students WHERE room_id = $1 ORDER BY joined_at',
        [roomId]
      );
      cb({ ok: true, students: rows });
    } catch (e) {
      cb({ ok: false, error: 'server_error' });
    }
  });

  // ---------- طالب: انضمام ----------
  socket.on('student:join', async ({ code, name }, cb) => {
    try {
      if (!name || !name.trim()) return cb({ ok: false, error: 'name_required' });

      const { rows: roomRows } = await pool.query(
        'SELECT id, status FROM rooms WHERE code = $1',
        [code]
      );
      if (roomRows.length === 0) return cb({ ok: false, error: 'room_not_found' });
      const room = roomRows[0];

      if (room.status === 'ended') return cb({ ok: false, error: 'room_ended' });

      // منع التكرار
      const { rows: exist } = await pool.query(
        'SELECT id FROM students WHERE room_id = $1 AND LOWER(name) = LOWER($2)',
        [room.id, name.trim()]
      );
      if (exist.length > 0) return cb({ ok: false, error: 'name_taken' });

      const { rows: inserted } = await pool.query(
        `INSERT INTO students (room_id, name, socket_id)
         VALUES ($1, $2, $3) RETURNING id, name, score`,
        [room.id, name.trim(), socket.id]
      );
      const student = inserted[0];

      socket.join(`room:${room.id}`);
      socket.data.studentId = student.id;
      socket.data.roomId = room.id;

      // إبلاغ المشرف
      const adminSockId = adminSockets.get(room.id);
      if (adminSockId) {
        io.to(adminSockId).emit('admin:studentJoined', {
          id: student.id, name: student.name, score: student.score
        });
      }

      cb({
        ok: true,
        studentId: student.id,
        roomId: room.id,
        status: room.status
      });
    } catch (e) {
      console.error('join error:', e);
      cb({ ok: false, error: 'server_error' });
    }
  });

  // ---------- مشرف: بدء الاختبار ----------
  socket.on('admin:startQuiz', async ({ roomId }, cb) => {
    try {
      // إذا تغير الـ Socket ID الخاص بالمشرف، نقوم بتحديثه تلقائياً بدلاً من رفض الطلب
      if (adminSockets.get(roomId) !== socket.id) {
        console.log(`🔄 Updating admin socket for room ${roomId} from ${adminSockets.get(roomId)} to ${socket.id}`);
        adminSockets.set(roomId, socket.id);
        socket.join(`admin:${roomId}`);
      }

      // جلب الأسئلة مباشرة من قاعدة البيانات لضمان عدم وجود أخطاء بالذاكرة
      const { rows } = await pool.query(
        'SELECT questions FROM rooms WHERE id = $1', [roomId]
      );
      if (rows.length === 0) return cb({ ok: false, error: 'room_not_found' });

      const questions = rows[0].questions;
      if (!questions || questions.length === 0) {
         return cb({ ok: false, error: 'no_questions' });
      }

      // تحديث الذاكرة المؤقتة
      roomQuestions.set(roomId, questions);
      if (!submittedAnswers.has(roomId)) submittedAnswers.set(roomId, new Map());

      // تحديث حالة الغرفة
      await pool.query(
        `UPDATE rooms SET status = 'active', current_question = 0,
         question_started_at = NOW() WHERE id = $1`,
        [roomId]
      );

      // إرسال السؤال الأول وتشغيل المؤقت
      sendQuestion(roomId, 0);
      startQuestionTimer(roomId, 0);

      cb({ ok: true });
    } catch (e) {
      console.error('startQuiz error:', e);
      cb({ ok: false, error: 'server_error' });
    }
  });

  // ---------- طالب: إرسال إجابة ----------
  socket.on('student:submitAnswer', async ({ roomId, questionIndex, answer }, cb) => {
    try {
      const studentId = socket.data.studentId;
      if (!studentId) return cb({ ok: false, error: 'not_joined' });

      // منع تكرار الإجابة
      const roomMap = submittedAnswers.get(roomId) || new Map();
      if (!roomMap.has(studentId)) roomMap.set(studentId, new Set());
      const set = roomMap.get(studentId);
      if (set.has(questionIndex)) return cb({ ok: false, error: 'already_answered' });

      const questions = roomQuestions.get(roomId);
      if (!questions || !questions[questionIndex])
        return cb({ ok: false, error: 'invalid_question' });

      const correct = isCorrect(answer, questions[questionIndex].answer);

      await pool.query(
        `INSERT INTO answers (student_id, question_index, answer, is_correct)
         VALUES ($1, $2, $3, $4)
         ON CONFLICT (student_id, question_index) DO NOTHING`,
        [studentId, questionIndex, answer || '', correct]
      );

      if (correct) {
        await pool.query(
          'UPDATE students SET score = score + 1 WHERE id = $1', [studentId]
        );
      }

      set.add(questionIndex);
      submittedAnswers.set(roomId, roomMap);

      // جلب الاسم
      const { rows: sRows } = await pool.query(
        'SELECT name, score FROM students WHERE id = $1', [studentId]
      );

      // إبلاغ المشرف
      const adminSockId = adminSockets.get(roomId);
      if (adminSockId) {
        io.to(adminSockId).emit('admin:answerSubmitted', {
          studentId,
          name: sRows[0]?.name || '',
          questionIndex,
          isCorrect: correct,
          answer: answer || ''
        });
      }

      cb({ ok: true, isCorrect: correct });
    } catch (e) {
      console.error('submitAnswer error:', e);
      cb({ ok: false, error: 'server_error' });
    }
  });

  // ---------- مشرف: انتقال إجباري ----------
  socket.on('admin:forceNext', async ({ roomId }, cb) => {
    try {
      // تحديث المشرف تلقائياً في حال تغير الـ Socket
      if (adminSockets.get(roomId) !== socket.id) {
        adminSockets.set(roomId, socket.id);
        socket.join(`admin:${roomId}`);
      }
      await advanceQuestion(roomId, true);
      cb({ ok: true });
    } catch (e) {
      cb({ ok: false, error: 'server_error' });
    }
  });

  // ---------- مشرف: إنهاء الاختبار ----------
  socket.on('admin:endQuiz', async ({ roomId }, cb) => {
    try {
      if (adminSockets.get(roomId) !== socket.id) {
        adminSockets.set(roomId, socket.id);
        socket.join(`admin:${roomId}`);
      }

      clearTimer(roomId);
      await pool.query(
        "UPDATE rooms SET status = 'ended' WHERE id = $1", [roomId]
      );

      const results = await getResults(roomId);

      io.to(`room:${roomId}`).emit('quiz:ended', { results });
      io.to(`admin:${roomId}`).emit('quiz:ended', { results });

      cb({ ok: true });
    } catch (e) {
      cb({ ok: false, error: 'server_error' });
    }
  });

  // ---------- مشرف: طلب النتائج الحالية ----------
  socket.on('admin:getLiveStatus', async ({ roomId, questionIndex }, cb) => {
    try {
      const { rows: students } = await pool.query(
        'SELECT id, name, score FROM students WHERE room_id = $1 ORDER BY joined_at',
        [roomId]
      );
      const { rows: answers } = await pool.query(
        `SELECT a.student_id, a.is_correct FROM answers a
         JOIN students s ON s.id = a.student_id
         WHERE s.room_id = $1 AND a.question_index = $2`,
        [roomId, questionIndex]
      );
      const ansMap = new Map(answers.map(a => [a.student_id, a.is_correct]));
      const waiting = [], correct = [], wrong = [];
      for (const s of students) {
        if (!ansMap.has(s.id)) waiting.push(s);
        else if (ansMap.get(s.id)) correct.push(s);
        else wrong.push(s);
      }
      cb({ ok: true, waiting, correct, wrong });
    } catch (e) {
      cb({ ok: false, error: 'server_error' });
    }
  });

  // ---------- قطع الاتصال ----------
  socket.on('disconnect', () => {
    // لا نحذف المشرف من الذاكرة فوراً، لأننا نحدثه تلقائياً عند إعادة الاتصال
    console.log('🔌 disconnected:', socket.id);
  });
});

// ============ منطق المؤقت والأسئلة ============

function clearTimer(roomId) {
  const t = roomTimers.get(roomId);
  if (t) { clearTimeout(t); roomTimers.delete(roomId); }
}

function startQuestionTimer(roomId, questionIndex) {
  clearTimer(roomId);
  const t = setTimeout(async () => {
    await advanceQuestion(roomId, false);
  }, QUESTION_DURATION * 1000);
  roomTimers.set(roomId, t);
}

async function sendQuestion(roomId, index) {
  const questions = roomQuestions.get(roomId);
  if (!questions || !questions[index]) return;
  const q = questions[index];
  
  const publicQ = {
    index,
    total: questions.length,
    z: q.z,
    symbol: q.symbol,
    name_ar: q.name_ar,
    name_en: q.name_en,
    duration: QUESTION_DURATION
  };
  io.to(`room:${roomId}`).emit('quiz:question', publicQ);
  io.to(`admin:${roomId}`).emit('admin:question', { ...publicQ, answer: q.answer });
}

async function advanceQuestion(roomId, forced) {
  clearTimer(roomId);
  try {
    const { rows } = await pool.query(
      'SELECT current_question, questions FROM rooms WHERE id = $1', [roomId]
    );
    if (rows.length === 0) return;
    const cur = rows[0].current_question;
    const questions = roomQuestions.get(roomId) || rows[0].questions;
    const next = cur + 1;

    io.to(`admin:${roomId}`).emit('admin:questionClosed', {
      questionIndex: cur, forced: !!forced
    });

    if (next >= questions.length) {
      await pool.query(
        "UPDATE rooms SET status = 'ended' WHERE id = $1", [roomId]
      );
      const results = await getResults(roomId);
      io.to(`room:${roomId}`).emit('quiz:ended', { results });
      io.to(`admin:${roomId}`).emit('quiz:ended', { results });
      return;
    }

    await pool.query(
      `UPDATE rooms SET current_question = $1, question_started_at = NOW()
       WHERE id = $2`,
      [next, roomId]
    );
    sendQuestion(roomId, next);
    startQuestionTimer(roomId, next);
  } catch (e) {
    console.error('advanceQuestion error:', e);
  }
}

async function getResults(roomId) {
  const { rows } = await pool.query(
    `SELECT id, name, score FROM students WHERE room_id = $1
     ORDER BY score DESC, name ASC`,
    [roomId]
  );
  return rows;
}

// ============ Static (بعد build) ============

const clientDist = path.join(__dirname, '..', 'client', 'dist');
app.use(express.static(clientDist));
app.get('*', (req, res) => {
  if (req.path.startsWith('/api')) return res.status(404).json({ error: 'not_found' });
  res.sendFile(path.join(clientDist, 'index.html'));
});

// ============ Start ============

const PORT = process.env.PORT || 3000;

initDb().then(() => {
  server.listen(PORT, () => {
    console.log(`⚡ Electron A running on port ${PORT}`);
  });
}).catch(err => {
  console.error('❌ DB init failed:', err);
  process.exit(1);
});