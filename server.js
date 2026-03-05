const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const { Pool } = require('pg');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// PostgreSQL 연결
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
});

// 미들웨어
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// 헬스체크
app.get('/', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: '남도교회 재정관리 API 서버',
    version: '1.0.0'
  });
});

// ========== 지출내역 API ==========

// 지출내역 조회
app.get('/api/expenses', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM expenses ORDER BY date DESC, _row_index DESC'
    );
    res.json({ success: true, data: result.rows });
  } catch (error) {
    console.error('Error fetching expenses:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// 지출 추가
app.post('/api/expenses', async (req, res) => {
  try {
    const { date, gubun, amount, dept, item, memo } = req.body;
    
    const result = await pool.query(
      `INSERT INTO expenses (date, gubun, amount, dept, item, memo) 
       VALUES ($1, $2, $3, $4, $5, $6) 
       RETURNING *`,
      [date, gubun, amount, dept, item, memo]
    );
    
    res.json({ success: true, data: result.rows[0] });
  } catch (error) {
    console.error('Error adding expense:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// 지출 수정
app.put('/api/expenses/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { date, gubun, amount, dept, item, memo } = req.body;
    
    const result = await pool.query(
      `UPDATE expenses 
       SET date = $1, gubun = $2, amount = $3, dept = $4, item = $5, memo = $6, updated_at = NOW()
       WHERE id = $7 
       RETURNING *`,
      [date, gubun, amount, dept, item, memo, id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Expense not found' });
    }
    
    res.json({ success: true, data: result.rows[0] });
  } catch (error) {
    console.error('Error updating expense:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// 지출 삭제
app.delete('/api/expenses/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const result = await pool.query(
      'DELETE FROM expenses WHERE id = $1 RETURNING *',
      [id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Expense not found' });
    }
    
    res.json({ success: true, data: result.rows[0] });
  } catch (error) {
    console.error('Error deleting expense:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// ========== 고정지출 API ==========

// 고정지출 조회
app.get('/api/fixed-expenses', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM fixed_expenses ORDER BY id'
    );
    res.json({ success: true, data: result.rows });
  } catch (error) {
    console.error('Error fetching fixed expenses:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// 고정지출 추가
app.post('/api/fixed-expenses', async (req, res) => {
  try {
    const { gubun, content, amount, dept, item, memo, status } = req.body;
    
    const result = await pool.query(
      `INSERT INTO fixed_expenses (gubun, content, amount, dept, item, memo, status) 
       VALUES ($1, $2, $3, $4, $5, $6, $7) 
       RETURNING *`,
      [gubun, content, amount, dept, item, memo, status || '사용']
    );
    
    res.json({ success: true, data: result.rows[0] });
  } catch (error) {
    console.error('Error adding fixed expense:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// 고정지출 수정
app.put('/api/fixed-expenses/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { gubun, content, amount, dept, item, memo, status } = req.body;
    
    const result = await pool.query(
      `UPDATE fixed_expenses 
       SET gubun = $1, content = $2, amount = $3, dept = $4, item = $5, memo = $6, status = $7, updated_at = NOW()
       WHERE id = $8 
       RETURNING *`,
      [gubun, content, amount, dept, item, memo, status, id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Fixed expense not found' });
    }
    
    res.json({ success: true, data: result.rows[0] });
  } catch (error) {
    console.error('Error updating fixed expense:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// 고정지출 삭제
app.delete('/api/fixed-expenses/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const result = await pool.query(
      'DELETE FROM fixed_expenses WHERE id = $1 RETURNING *',
      [id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Fixed expense not found' });
    }
    
    res.json({ success: true, data: result.rows[0] });
  } catch (error) {
    console.error('Error deleting fixed expense:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// ========== 예산 API ==========

// 예산 조회
app.get('/api/budget', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM budget ORDER BY id'
    );
    res.json({ success: true, data: result.rows });
  } catch (error) {
    console.error('Error fetching budget:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// ========== 수입내역 API ==========

// 수입내역 조회
app.get('/api/income', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM income ORDER BY date DESC'
    );
    res.json({ success: true, data: result.rows });
  } catch (error) {
    console.error('Error fetching income:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// ========== 교인명부 API ==========

// 교인명부 조회
app.get('/api/members', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM members ORDER BY name'
    );
    res.json({ success: true, data: result.rows });
  } catch (error) {
    console.error('Error fetching members:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// ========== 대시보드 통계 API ==========

// 대시보드 데이터
app.get('/api/dashboard', async (req, res) => {
  try {
    // 이번 달 수입/지출
    const thisMonth = new Date().toISOString().slice(0, 7);
    
    const [incomeResult, expenseResult] = await Promise.all([
      pool.query(
        "SELECT COALESCE(SUM(amount), 0) as total FROM income WHERE date LIKE $1",
        [thisMonth + '%']
      ),
      pool.query(
        "SELECT COALESCE(SUM(amount), 0) as total FROM expenses WHERE date LIKE $1",
        [thisMonth + '%']
      )
    ]);
    
    const income = parseFloat(incomeResult.rows[0].total);
    const expense = parseFloat(expenseResult.rows[0].total);
    
    res.json({ 
      success: true, 
      data: {
        income,
        expense,
        balance: income - expense
      }
    });
  } catch (error) {
    console.error('Error fetching dashboard data:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// 서버 시작
app.listen(PORT, () => {
  console.log(`🚀 남도교회 재정관리 API 서버 실행 중: http://localhost:${PORT}`);
});
