-- 남도교회 재정관리 시스템 데이터베이스 스키마

-- 지출내역 테이블
CREATE TABLE IF NOT EXISTS expenses (
    id SERIAL PRIMARY KEY,
    date VARCHAR(10) NOT NULL,
    gubun VARCHAR(50),
    amount NUMERIC(12, 2) NOT NULL DEFAULT 0,
    dept VARCHAR(100),
    item VARCHAR(100),
    memo TEXT,
    _row_index INTEGER,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_expenses_date ON expenses(date);
CREATE INDEX idx_expenses_dept ON expenses(dept);
CREATE INDEX idx_expenses_item ON expenses(item);

-- 고정지출 테이블
CREATE TABLE IF NOT EXISTS fixed_expenses (
    id SERIAL PRIMARY KEY,
    gubun VARCHAR(50),
    content VARCHAR(200) NOT NULL,
    amount NUMERIC(12, 2) NOT NULL DEFAULT 0,
    dept VARCHAR(100),
    item VARCHAR(100),
    memo TEXT,
    status VARCHAR(20) DEFAULT '사용',
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_fixed_expenses_status ON fixed_expenses(status);

-- 예산 테이블
CREATE TABLE IF NOT EXISTS budget (
    id SERIAL PRIMARY KEY,
    dept VARCHAR(100) NOT NULL,
    item VARCHAR(100) NOT NULL,
    budget_2026 NUMERIC(12, 2) DEFAULT 0,
    actual_2026 NUMERIC(12, 2) DEFAULT 0,
    memo TEXT,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_budget_dept ON budget(dept);

-- 수입내역 테이블
CREATE TABLE IF NOT EXISTS income (
    id SERIAL PRIMARY KEY,
    date VARCHAR(10) NOT NULL,
    category VARCHAR(100),
    amount NUMERIC(12, 2) NOT NULL DEFAULT 0,
    member_name VARCHAR(100),
    memo TEXT,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_income_date ON income(date);

-- 교인명부 테이블
CREATE TABLE IF NOT EXISTS members (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    phone VARCHAR(20),
    address TEXT,
    birth_date VARCHAR(10),
    join_date VARCHAR(10),
    position VARCHAR(50),
    memo TEXT,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_members_name ON members(name);

-- 구분 관리 테이블
CREATE TABLE IF NOT EXISTS categories (
    id SERIAL PRIMARY KEY,
    type VARCHAR(50) NOT NULL,
    name VARCHAR(100) NOT NULL,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_categories_type ON categories(type);

-- 샘플 데이터 삽입 (선택사항)

-- 구분 관리 샘플
INSERT INTO categories (type, name) VALUES
('지출구분', '재정부'),
('지출구분', '전도부'),
('지출구분', '교회학교부'),
('지출구분', '음악부'),
('지출구분', '선교부'),
('지출구분', '관리부'),
('지출구분', '차량관리부'),
('지출구분', '특별사역팀')
ON CONFLICT DO NOTHING;
