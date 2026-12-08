-- ============================================================
--  SKILL EXCHANGE PLATFORM — MySQL Database
--  Database Name : skill_db
--  Project       : Skill Exchange Platform
--  Backend       : Spring Boot + Java
--  Build Tool    : Maven
-- ============================================================

-- Step 1: Database create karo
CREATE DATABASE IF NOT EXISTS skill_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE skill_db;

-- ============================================================
-- TABLE 1: users
-- ============================================================
CREATE TABLE IF NOT EXISTS users (
    user_id        INT AUTO_INCREMENT PRIMARY KEY,
    first_name     VARCHAR(50)   NOT NULL,
    last_name      VARCHAR(50)   NOT NULL,
    username       VARCHAR(50)   NOT NULL UNIQUE,
    email          VARCHAR(100)  NOT NULL UNIQUE,
    password_hash  VARCHAR(255)  NOT NULL,
    profile_photo  VARCHAR(255)  DEFAULT NULL,
    bio            TEXT          DEFAULT NULL,
    location       VARCHAR(100)  DEFAULT NULL,
    college        VARCHAR(150)  DEFAULT NULL,
    github_url     VARCHAR(255)  DEFAULT NULL,
    languages      VARCHAR(100)  DEFAULT 'Hindi, English',
    plan           ENUM('free','premium') DEFAULT 'free',
    is_verified    TINYINT(1)    DEFAULT 0,
    is_active      TINYINT(1)    DEFAULT 1,
    last_seen      DATETIME      DEFAULT NULL,
    created_at     DATETIME      DEFAULT CURRENT_TIMESTAMP,
    updated_at     DATETIME      DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    INDEX idx_email    (email),
    INDEX idx_username (username),
    INDEX idx_plan     (plan)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- TABLE 2: skill_categories
-- ============================================================
CREATE TABLE IF NOT EXISTS skill_categories (
    category_id    INT AUTO_INCREMENT PRIMARY KEY,
    category_name  VARCHAR(80)  NOT NULL UNIQUE,
    icon_emoji     VARCHAR(10)  DEFAULT NULL,
    created_at     DATETIME     DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- TABLE 3: skills
-- ============================================================
CREATE TABLE IF NOT EXISTS skills (
    skill_id      INT AUTO_INCREMENT PRIMARY KEY,
    skill_name    VARCHAR(100)  NOT NULL UNIQUE,
    category_id   INT           NOT NULL,
    description   TEXT          DEFAULT NULL,
    created_at    DATETIME      DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (category_id)
        REFERENCES skill_categories(category_id)
        ON DELETE RESTRICT ON UPDATE CASCADE,
    INDEX idx_category (category_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- TABLE 4: user_skills
-- ============================================================
CREATE TABLE IF NOT EXISTS user_skills (
    user_skill_id  INT AUTO_INCREMENT PRIMARY KEY,
    user_id        INT  NOT NULL,
    skill_id       INT  NOT NULL,
    skill_type     ENUM('teach','learn')                      NOT NULL,
    proficiency    ENUM('beginner','intermediate','expert')   DEFAULT 'intermediate',
    created_at     DATETIME DEFAULT CURRENT_TIMESTAMP,

    UNIQUE KEY uq_user_skill_type (user_id, skill_id, skill_type),
    FOREIGN KEY (user_id)  REFERENCES users(user_id)   ON DELETE CASCADE,
    FOREIGN KEY (skill_id) REFERENCES skills(skill_id) ON DELETE CASCADE,
    INDEX idx_user_id   (user_id),
    INDEX idx_skill_id  (skill_id),
    INDEX idx_type      (skill_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- TABLE 5: availability
-- ============================================================
CREATE TABLE IF NOT EXISTS availability (
    availability_id  INT AUTO_INCREMENT PRIMARY KEY,
    user_id          INT  NOT NULL,
    day_of_week      ENUM('Mon','Tue','Wed','Thu','Fri','Sat','Sun') NOT NULL,
    time_slot        ENUM('Morning','Afternoon','Evening','Night')   NOT NULL,
    is_available     TINYINT(1)  DEFAULT 1,
    created_at       DATETIME    DEFAULT CURRENT_TIMESTAMP,
    updated_at       DATETIME    DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    UNIQUE KEY uq_user_day_slot (user_id, day_of_week, time_slot),
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    INDEX idx_user_avail (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- TABLE 6: session_preferences
-- ============================================================
CREATE TABLE IF NOT EXISTS session_preferences (
    pref_id           INT AUTO_INCREMENT PRIMARY KEY,
    user_id           INT  NOT NULL UNIQUE,
    duration_minutes  INT  DEFAULT 60,
    session_mode      ENUM('video','chat','both') DEFAULT 'both',
    timezone          VARCHAR(60) DEFAULT 'Asia/Kolkata',
    updated_at        DATETIME    DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- TABLE 7: match_requests
-- ============================================================
CREATE TABLE IF NOT EXISTS match_requests (
    match_id            INT AUTO_INCREMENT PRIMARY KEY,
    sender_id           INT  NOT NULL,
    receiver_id         INT  NOT NULL,
    status              ENUM('pending','accepted','rejected','cancelled') DEFAULT 'pending',
    compat_score        DECIMAL(5,2)  DEFAULT NULL,
    skill_match_score   DECIMAL(5,2)  DEFAULT NULL,
    avail_match_score   DECIMAL(5,2)  DEFAULT NULL,
    sender_teach_skill  INT           DEFAULT NULL,
    sender_learn_skill  INT           DEFAULT NULL,
    message             TEXT          DEFAULT NULL,
    requested_at        DATETIME      DEFAULT CURRENT_TIMESTAMP,
    responded_at        DATETIME      DEFAULT NULL,

    UNIQUE KEY uq_sender_receiver (sender_id, receiver_id),
    FOREIGN KEY (sender_id)           REFERENCES users(user_id)   ON DELETE CASCADE,
    FOREIGN KEY (receiver_id)         REFERENCES users(user_id)   ON DELETE CASCADE,
    FOREIGN KEY (sender_teach_skill)  REFERENCES skills(skill_id) ON DELETE SET NULL,
    FOREIGN KEY (sender_learn_skill)  REFERENCES skills(skill_id) ON DELETE SET NULL,
    INDEX idx_sender    (sender_id),
    INDEX idx_receiver  (receiver_id),
    INDEX idx_status    (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- TABLE 8: sessions
-- ============================================================
CREATE TABLE IF NOT EXISTS sessions (
    session_id      INT AUTO_INCREMENT PRIMARY KEY,
    match_id        INT  NOT NULL,
    host_id         INT  NOT NULL,
    participant_id  INT  NOT NULL,
    teach_skill_id  INT  DEFAULT NULL,
    learn_skill_id  INT  DEFAULT NULL,
    session_mode    ENUM('video','chat')                              DEFAULT 'video',
    meeting_link    VARCHAR(255)                                      DEFAULT NULL,
    scheduled_at    DATETIME     NOT NULL,
    duration_min    INT          DEFAULT 60,
    status          ENUM('scheduled','ongoing','completed','cancelled') DEFAULT 'scheduled',
    notes           TEXT         DEFAULT NULL,
    completed_at    DATETIME     DEFAULT NULL,
    created_at      DATETIME     DEFAULT CURRENT_TIMESTAMP,
    updated_at      DATETIME     DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    FOREIGN KEY (match_id)        REFERENCES match_requests(match_id) ON DELETE CASCADE,
    FOREIGN KEY (host_id)         REFERENCES users(user_id)           ON DELETE CASCADE,
    FOREIGN KEY (participant_id)  REFERENCES users(user_id)           ON DELETE CASCADE,
    FOREIGN KEY (teach_skill_id)  REFERENCES skills(skill_id)         ON DELETE SET NULL,
    FOREIGN KEY (learn_skill_id)  REFERENCES skills(skill_id)         ON DELETE SET NULL,
    INDEX idx_host        (host_id),
    INDEX idx_participant (participant_id),
    INDEX idx_status      (status),
    INDEX idx_scheduled   (scheduled_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- TABLE 9: ratings
-- ============================================================
CREATE TABLE IF NOT EXISTS ratings (
    rating_id    INT AUTO_INCREMENT PRIMARY KEY,
    session_id   INT      NOT NULL,
    rater_id     INT      NOT NULL,
    rated_id     INT      NOT NULL,
    stars        TINYINT  NOT NULL CHECK (stars BETWEEN 1 AND 5),
    review_text  TEXT     DEFAULT NULL,
    skill_id     INT      DEFAULT NULL,
    created_at   DATETIME DEFAULT CURRENT_TIMESTAMP,

    UNIQUE KEY uq_session_rater (session_id, rater_id),
    FOREIGN KEY (session_id) REFERENCES sessions(session_id) ON DELETE CASCADE,
    FOREIGN KEY (rater_id)   REFERENCES users(user_id)       ON DELETE CASCADE,
    FOREIGN KEY (rated_id)   REFERENCES users(user_id)       ON DELETE CASCADE,
    FOREIGN KEY (skill_id)   REFERENCES skills(skill_id)     ON DELETE SET NULL,
    INDEX idx_rated  (rated_id),
    INDEX idx_rater  (rater_id),
    INDEX idx_stars  (stars)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- TABLE 10: conversations
-- ============================================================
CREATE TABLE IF NOT EXISTS conversations (
    conv_id       INT AUTO_INCREMENT PRIMARY KEY,
    match_id      INT  NOT NULL UNIQUE,
    user1_id      INT  NOT NULL,
    user2_id      INT  NOT NULL,
    last_message  TEXT     DEFAULT NULL,
    last_msg_at   DATETIME DEFAULT NULL,
    created_at    DATETIME DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (match_id)  REFERENCES match_requests(match_id) ON DELETE CASCADE,
    FOREIGN KEY (user1_id)  REFERENCES users(user_id)            ON DELETE CASCADE,
    FOREIGN KEY (user2_id)  REFERENCES users(user_id)            ON DELETE CASCADE,
    INDEX idx_user1 (user1_id),
    INDEX idx_user2 (user2_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- TABLE 11: messages
-- ============================================================
CREATE TABLE IF NOT EXISTS messages (
    message_id    INT AUTO_INCREMENT PRIMARY KEY,
    conv_id       INT  NOT NULL,
    sender_id     INT  NOT NULL,
    message_type  ENUM('text','session_request','meet_link','file','emoji') DEFAULT 'text',
    content       TEXT         NOT NULL,
    file_url      VARCHAR(255) DEFAULT NULL,
    is_read       TINYINT(1)   DEFAULT 0,
    sent_at       DATETIME     DEFAULT CURRENT_TIMESTAMP,
    read_at       DATETIME     DEFAULT NULL,

    FOREIGN KEY (conv_id)    REFERENCES conversations(conv_id) ON DELETE CASCADE,
    FOREIGN KEY (sender_id)  REFERENCES users(user_id)          ON DELETE CASCADE,
    INDEX idx_conv     (conv_id),
    INDEX idx_sender   (sender_id),
    INDEX idx_sent_at  (sent_at),
    INDEX idx_is_read  (is_read)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- TABLE 12: notifications
-- ============================================================
CREATE TABLE IF NOT EXISTS notifications (
    notif_id    INT AUTO_INCREMENT PRIMARY KEY,
    user_id     INT  NOT NULL,
    type        ENUM(
                  'match_request','match_accepted','match_rejected',
                  'new_message','session_scheduled','session_reminder',
                  'session_completed','rating_received','ai_match_found'
                ) NOT NULL,
    title       VARCHAR(150)  NOT NULL,
    body        TEXT          DEFAULT NULL,
    ref_id      INT           DEFAULT NULL,
    ref_type    VARCHAR(50)   DEFAULT NULL,
    is_read     TINYINT(1)    DEFAULT 0,
    created_at  DATETIME      DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    INDEX idx_user_notif  (user_id),
    INDEX idx_is_read     (is_read),
    INDEX idx_type        (type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- TABLE 13: ai_match_scores
-- ============================================================
CREATE TABLE IF NOT EXISTS ai_match_scores (
    score_id       INT AUTO_INCREMENT PRIMARY KEY,
    user_a_id      INT           NOT NULL,
    user_b_id      INT           NOT NULL,
    overall_score  DECIMAL(5,2)  NOT NULL,
    skill_score    DECIMAL(5,2)  DEFAULT NULL,
    avail_score    DECIMAL(5,2)  DEFAULT NULL,
    rating_score   DECIMAL(5,2)  DEFAULT NULL,
    computed_at    DATETIME      DEFAULT CURRENT_TIMESTAMP,
    is_stale       TINYINT(1)    DEFAULT 0,

    UNIQUE KEY uq_pair (user_a_id, user_b_id),
    FOREIGN KEY (user_a_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (user_b_id) REFERENCES users(user_id) ON DELETE CASCADE,
    INDEX idx_score (overall_score DESC)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- TABLE 14: user_goals
-- ============================================================
CREATE TABLE IF NOT EXISTS user_goals (
    goal_id       INT AUTO_INCREMENT PRIMARY KEY,
    user_id       INT          NOT NULL,
    goal_text     VARCHAR(200) NOT NULL,
    is_done       TINYINT(1)   DEFAULT 0,
    created_at    DATETIME     DEFAULT CURRENT_TIMESTAMP,
    completed_at  DATETIME     DEFAULT NULL,

    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    INDEX idx_user_goals (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- TABLE 15: activity_log
-- ============================================================
CREATE TABLE IF NOT EXISTS activity_log (
    log_id       INT AUTO_INCREMENT PRIMARY KEY,
    user_id      INT  NOT NULL,
    action_type  ENUM(
                   'match_sent','match_received','match_accepted',
                   'session_scheduled','session_completed',
                   'rating_given','rating_received',
                   'profile_updated','skill_added','ai_scan_run'
                 ) NOT NULL,
    description  VARCHAR(255)  NOT NULL,
    ref_id       INT           DEFAULT NULL,
    created_at   DATETIME      DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    INDEX idx_user_log (user_id),
    INDEX idx_created  (created_at DESC)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- TABLE 16: admins
-- ============================================================
CREATE TABLE IF NOT EXISTS admins (
    admin_id       INT AUTO_INCREMENT PRIMARY KEY,
    name           VARCHAR(100)  NOT NULL,
    email          VARCHAR(100)  NOT NULL UNIQUE,
    password_hash  VARCHAR(255)  NOT NULL,
    role           ENUM('super_admin','moderator') DEFAULT 'moderator',
    is_active      TINYINT(1)    DEFAULT 1,
    created_at     DATETIME      DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- SEED DATA — Skill Categories
-- ============================================================
INSERT IGNORE INTO skill_categories (category_name, icon_emoji) VALUES
  ('Programming',        '💻'),
  ('Web Development',    '🌐'),
  ('Data Science / ML',  '🤖'),
  ('Design / UI-UX',     '🎨'),
  ('Database',           '🗄️'),
  ('Mobile Dev',         '📱'),
  ('Photography',        '📷'),
  ('Music',              '🎵'),
  ('Fitness / Yoga',     '🧘'),
  ('Languages',          '🗣️'),
  ('Business / Excel',   '📊'),
  ('Other',              '🌟');

-- ============================================================
-- SEED DATA — Skills
-- ============================================================
INSERT IGNORE INTO skills (skill_name, category_id) VALUES
  -- Programming (cat 1)
  ('Python',           1), ('Java',          1), ('C++',           1), ('C',             1),
  -- Web Development (cat 2)
  ('JavaScript',       2), ('React.js',      2), ('Spring Boot',   2), ('HTML & CSS',    2),
  ('Node.js',          2), ('Vue.js',         2), ('Angular',       2),
  -- Data Science (cat 3)
  ('Machine Learning', 3), ('Data Science',  3), ('Deep Learning', 3), ('TensorFlow',    3),
  -- Design (cat 4)
  ('Figma',            4), ('UI/UX Design',  4), ('Prototyping',   4), ('Adobe XD',      4),
  -- Database (cat 5)
  ('MySQL',            5), ('MongoDB',       5), ('PostgreSQL',    5), ('Oracle DB',     5),
  -- Mobile (cat 6)
  ('Android Dev',      6), ('Flutter',       6), ('React Native',  6),
  -- Photography (cat 7)
  ('Photography',      7), ('Video Editing', 7), ('Lightroom',     7),
  -- Music (cat 8)
  ('Guitar',           8), ('Music Theory',  8), ('Singing',       8), ('Piano',         8),
  -- Fitness (cat 9)
  ('Yoga',             9), ('Fitness',       9), ('Meditation',    9),
  -- Languages (cat 10)
  ('Hindi',           10), ('English',      10), ('French',       10), ('German',       10),
  -- Business (cat 11)
  ('Excel',           11), ('Power BI',     11), ('Data Analysis',11), ('Tally',        11);

-- ============================================================
-- SEED DATA — Demo Users
-- ============================================================
INSERT IGNORE INTO users
  (first_name, last_name, username, email, password_hash, bio, location, college, plan)
VALUES
  ('Demo',   'User',   'demo.user',  'user@skillswap.com',  '$2a$10$demoHashUser1111111111',  'Demo account for testing',            'Mumbai, MH',    'ABC College',     'free'),
  ('Priya',  'Kaur',   'priya.k',   'priya@example.com',   '$2a$10$demoHashPriya222222222',  'Data scientist with Python expertise', 'Pune, MH',      'MIT Pune',        'free'),
  ('Rahul',  'Sharma', 'rahul.s',   'rahul@example.com',   '$2a$10$demoHashRahul333333333',  'Senior UI/UX designer',               'Indore, MP',    'SGSITS Indore',   'premium'),
  ('Anjali', 'Mehta',  'anjali.m',  'anjali@example.com',  '$2a$10$demoHashAnjali44444444',  'Professional photographer',           'Bhopal, MP',    'BU Bhopal',       'free'),
  ('Vikram', 'Tiwari', 'vikram.t',  'vikram@example.com',  '$2a$10$demoHashVikram55555555',  'Music teacher and guitarist',         'Jaipur, RJ',    'Univ Rajasthan',  'free');

-- ============================================================
-- SEED DATA — User Skills
-- ============================================================
-- Demo User teaches React.js, Java, MySQL | wants UI/UX, Python
INSERT IGNORE INTO user_skills (user_id, skill_id, skill_type, proficiency) VALUES
  (1, 6,  'teach', 'expert'),       -- React.js
  (1, 2,  'teach', 'intermediate'), -- Java
  (1, 20, 'teach', 'intermediate'), -- MySQL
  (1, 7,  'teach', 'beginner'),     -- Spring Boot
  (1, 17, 'learn', 'beginner'),     -- UI/UX Design
  (1, 1,  'learn', 'beginner'),     -- Python
  (1, 12, 'learn', 'beginner'),     -- Machine Learning

  -- Priya teaches Python, ML | wants React, UI/UX
  (2, 1,  'teach', 'expert'),
  (2, 12, 'teach', 'expert'),
  (2, 13, 'teach', 'intermediate'),
  (2, 6,  'learn', 'beginner'),
  (2, 17, 'learn', 'beginner'),

  -- Rahul teaches Figma, UI/UX | wants Java
  (3, 16, 'teach', 'expert'),
  (3, 17, 'teach', 'expert'),
  (3, 2,  'learn', 'beginner'),

  -- Anjali teaches Photography | wants Python
  (4, 26, 'teach', 'expert'),
  (4, 27, 'teach', 'intermediate'),
  (4, 1,  'learn', 'beginner'),

  -- Vikram teaches Guitar | wants React.js
  (5, 30, 'teach', 'expert'),
  (5, 31, 'teach', 'intermediate'),
  (5, 6,  'learn', 'beginner');

-- ============================================================
-- SEED DATA — Availability
-- ============================================================
INSERT IGNORE INTO availability (user_id, day_of_week, time_slot) VALUES
  (1,'Mon','Evening'), (1,'Mon','Night'),
  (1,'Wed','Evening'), (1,'Wed','Night'),
  (1,'Fri','Evening'), (1,'Fri','Night'),
  (2,'Mon','Morning'), (2,'Tue','Evening'),
  (2,'Sat','Morning'), (2,'Sun','Afternoon'),
  (3,'Wed','Evening'), (3,'Thu','Evening'),
  (3,'Fri','Evening'), (3,'Sat','Afternoon');

-- ============================================================
-- SEED DATA — Session Preferences
-- ============================================================
INSERT IGNORE INTO session_preferences (user_id, duration_minutes, session_mode, timezone) VALUES
  (1, 60, 'both',  'Asia/Kolkata'),
  (2, 60, 'video', 'Asia/Kolkata'),
  (3, 90, 'video', 'Asia/Kolkata'),
  (4, 60, 'both',  'Asia/Kolkata'),
  (5, 60, 'video', 'Asia/Kolkata');

-- ============================================================
-- SEED DATA — AI Match Scores
-- ============================================================
INSERT IGNORE INTO ai_match_scores
  (user_a_id, user_b_id, overall_score, skill_score, avail_score, rating_score)
VALUES
  (1, 2, 94.00, 95.00, 90.00, 97.00),
  (1, 3, 88.00, 88.00, 85.00, 91.00),
  (1, 4, 83.00, 82.00, 88.00, 79.00),
  (1, 5, 79.00, 78.00, 82.00, 77.00);

-- ============================================================
-- SEED DATA — Match Requests
-- ============================================================
INSERT IGNORE INTO match_requests
  (sender_id, receiver_id, status, compat_score, sender_teach_skill, sender_learn_skill, message)
VALUES
  (1, 2, 'accepted', 94.00, 6,  1,  'Hi Priya! React.js for Python — great exchange!'),
  (1, 3, 'pending',  88.00, 2,  17, 'Hi Rahul! Java for Figma — interested?'),
  (4, 1, 'accepted', 83.00, 26, 1,  'Hi! Photography for Python — lets do it!');

-- ============================================================
-- SEED DATA — Conversations
-- ============================================================
INSERT IGNORE INTO conversations (match_id, user1_id, user2_id, last_message, last_msg_at) VALUES
  (1, 1, 2, 'Google Meet at 6 PM works for me!', NOW()),
  (3, 1, 4, 'That was an amazing session, thank you!', NOW());

-- ============================================================
-- SEED DATA — Messages
-- ============================================================
INSERT IGNORE INTO messages (conv_id, sender_id, message_type, content, is_read) VALUES
  (1, 2, 'text', 'Hi! I think we are a perfect skill match!', 1),
  (1, 1, 'text', 'Hey! Yes, React for Python is a great deal!', 1),
  (1, 1, 'meet_link', 'Here is the Google Meet link: meet.google.com/abc-xyz-123', 1),
  (1, 2, 'text', 'Google Meet at 6 PM works for me!', 0),
  (2, 4, 'text', 'Hi! Photography for Python sounds fun!', 1),
  (2, 1, 'text', 'Yes! Looking forward to it.', 1);

-- ============================================================
-- SEED DATA — Sessions
-- ============================================================
INSERT IGNORE INTO sessions
  (match_id, host_id, participant_id, teach_skill_id, learn_skill_id,
   session_mode, meeting_link, scheduled_at, duration_min, status)
VALUES
  (1, 1, 2, 6,  1, 'video', 'meet.google.com/abc-xyz-123', DATE_ADD(NOW(), INTERVAL 1 DAY),  60, 'scheduled'),
  (3, 4, 1, 26, 1, 'chat',  NULL,                           DATE_ADD(NOW(), INTERVAL 3 DAY),  60, 'scheduled');

-- ============================================================
-- SEED DATA — Ratings (past sessions)
-- ============================================================
INSERT IGNORE INTO ratings (session_id, rater_id, rated_id, stars, review_text, skill_id) VALUES
  (1, 2, 1, 5, 'Excellent React.js teacher! Very clear explanation.', 6),
  (1, 1, 2, 5, 'Priya explained Python so well. Highly recommend!', 1);

-- ============================================================
-- SEED DATA — User Goals
-- ============================================================
INSERT IGNORE INTO user_goals (user_id, goal_text, is_done) VALUES
  (1, 'Complete 5 sessions',        1),
  (1, 'Learn UI/UX basics',         0),
  (1, 'Achieve 4.5+ rating',        0),
  (1, 'Get verified badge',         0),
  (2, 'Learn React.js basics',      0),
  (3, 'Learn Spring Boot basics',   0);

-- ============================================================
-- SEED DATA — Notifications
-- ============================================================
INSERT IGNORE INTO notifications (user_id, type, title, body, ref_id, ref_type) VALUES
  (1, 'match_accepted',    'Priya accepted your request!',    'Start chatting now.',                          1, 'match'),
  (1, 'rating_received',   'New 5-star rating!',              'Priya gave you 5 stars for React.js session.', 1, 'session'),
  (1, 'ai_match_found',    'AI found 3 new matches!',         'Check your new learning partners.',            NULL, NULL),
  (1, 'session_scheduled', 'Session scheduled!',              'React + Python session tomorrow at 6 PM.',     1, 'session');

-- ============================================================
-- SEED DATA — Activity Log
-- ============================================================
INSERT IGNORE INTO activity_log (user_id, action_type, description, ref_id) VALUES
  (1, 'match_sent',        'You sent a connect request to Priya Kaur', 1),
  (1, 'match_accepted',    'Priya Kaur accepted your connect request',  1),
  (1, 'session_scheduled', 'Session scheduled with Priya Kaur',         1),
  (1, 'rating_received',   'Priya Kaur gave you 5 stars',               1),
  (1, 'ai_scan_run',       'AI found 3 new potential matches',          NULL);

-- ============================================================
-- VERIFY — Show all tables created
-- ============================================================
SELECT
    table_name        AS 'Table Name',
    table_rows        AS 'Rows',
    create_time       AS 'Created At'
FROM information_schema.tables
WHERE table_schema = 'skill_db'
ORDER BY table_name;

-- ============================================================
-- END OF skill_db DATABASE SETUP
-- ============================================================
