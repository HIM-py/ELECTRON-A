-- Rooms
CREATE TABLE IF NOT EXISTS rooms (
    id SERIAL PRIMARY KEY,
    code VARCHAR(6) UNIQUE NOT NULL,
    status VARCHAR(20) DEFAULT 'waiting',
    questions JSONB NOT NULL,
    current_question INT DEFAULT 0,
    question_started_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW(),
    admin_token VARCHAR(64),
    time_limit INT DEFAULT 45
);

-- Students
CREATE TABLE IF NOT EXISTS students (
    id SERIAL PRIMARY KEY,
    room_id INT REFERENCES rooms(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    socket_id VARCHAR(100),
    score INT DEFAULT 0,
    joined_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(room_id, name)
);

-- Answers
CREATE TABLE IF NOT EXISTS answers (
    id SERIAL PRIMARY KEY,
    student_id INT REFERENCES students(id) ON DELETE CASCADE,
    question_index INT NOT NULL,
    answer TEXT,
    is_correct BOOLEAN,
    answered_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(student_id, question_index)
);

CREATE INDEX IF NOT EXISTS idx_students_room ON students(room_id);
CREATE INDEX IF NOT EXISTS idx_answers_student ON answers(student_id);

-- تحديث الجدول إذا كان موجوداً مسبقاً
ALTER TABLE rooms ADD COLUMN IF NOT EXISTS admin_token VARCHAR(64);
ALTER TABLE rooms ADD COLUMN IF NOT EXISTS time_limit INT DEFAULT 45;
