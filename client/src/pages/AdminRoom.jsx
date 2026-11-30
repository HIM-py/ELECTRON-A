  // ---------- مشرف: بدء الاختبار ----------
  socket.on('admin:startQuiz', async ({ roomId }, cb) => {
    try {
      // 1. جلب الغرفة والأسئلة من قاعدة البيانات
      const { rows } = await pool.query(
        'SELECT questions FROM rooms WHERE id = $1', [roomId]
      );
      
      if (rows.length === 0) return cb({ ok: false, error: 'room_not_found' });

      const questions = rows[0].questions;
      if (!questions || questions.length === 0) {
        return cb({ ok: false, error: 'no_questions' });
      }

      // 2. تحديث الذاكرة المؤقتة للسيرفر
      roomQuestions.set(roomId, questions);
      if (!submittedAnswers.has(roomId)) submittedAnswers.set(roomId, new Map());

      // 3. تحديث حالة الروم في قاعدة البيانات إلى "active"
      await pool.query(
        `UPDATE rooms SET status = 'active', current_question = 0,
         question_started_at = NOW() WHERE id = $1`,
        [roomId]
      );

      // 4. إرسال السؤال الأول للطلاب والمشرف
      sendQuestion(roomId, 0);
      startQuestionTimer(roomId, 0);

      cb({ ok: true });
    } catch (e) {
      console.error('startQuiz error:', e);
      cb({ ok: false, error: 'server_error' });
    }
  });