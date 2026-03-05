# 남도교회 재정관리 API 서버

Node.js + Express + PostgreSQL 기반 REST API 서버

## 🚀 Render 배포 가이드

### 1단계: GitHub 리포지토리 생성

```bash
# 새 리포지토리 생성
git init
git add .
git commit -m "Initial commit: API server"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/namdochFIN-api.git
git push -u origin main
```

### 2단계: Render PostgreSQL 생성

1. [Render Dashboard](https://dashboard.render.com) 접속
2. **New +** → **PostgreSQL** 클릭
3. 설정:
   - **Name**: `namdoch-finance-db`
   - **Database**: `namdoch_finance`
   - **User**: (자동 생성)
   - **Region**: `Singapore (Southeast Asia)` (가장 가까운 지역)
   - **Plan**: `Free`
4. **Create Database** 클릭
5. **Internal Database URL** 복사 (나중에 사용)

### 3단계: 데이터베이스 스키마 생성

1. Render PostgreSQL 페이지에서 **Connect** 클릭
2. **PSQL Command** 복사
3. 터미널에서 실행:
```bash
# PSQL 접속
psql postgresql://...복사한URL...

# 스키마 실행
\i schema.sql

# 또는 직접 복사/붙여넣기
```

또는 Render 웹 쉘 사용:
1. PostgreSQL 페이지 → **Shell** 탭
2. `schema.sql` 내용 복사/붙여넣기

### 4단계: Render Web Service 생성

1. **New +** → **Web Service** 클릭
2. GitHub 리포지토리 연결:
   - **Connect your repository** → `namdochFIN-api` 선택
3. 설정:
   - **Name**: `namdoch-finance-api`
   - **Region**: `Singapore (Southeast Asia)`
   - **Branch**: `main`
   - **Root Directory**: (비워두기 또는 `backend`)
   - **Runtime**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Plan**: `Free`
4. **Environment Variables** 추가:
   - **Key**: `DATABASE_URL`
   - **Value**: (2단계에서 복사한 Internal Database URL 붙여넣기)
   - **Key**: `NODE_ENV`
   - **Value**: `production`
5. **Create Web Service** 클릭

### 5단계: 배포 확인

1. 배포 완료 대기 (1-2분)
2. 생성된 URL 확인 (예: `https://namdoch-finance-api.onrender.com`)
3. 브라우저에서 접속:
   ```
   https://namdoch-finance-api.onrender.com
   ```
   → `{ "status": "OK", ... }` 응답 확인

4. API 테스트:
   ```
   https://namdoch-finance-api.onrender.com/api/expenses
   ```

## 📡 API 엔드포인트

### 지출내역
- `GET /api/expenses` - 전체 조회
- `POST /api/expenses` - 추가
- `PUT /api/expenses/:id` - 수정
- `DELETE /api/expenses/:id` - 삭제

### 고정지출
- `GET /api/fixed-expenses` - 전체 조회
- `POST /api/fixed-expenses` - 추가
- `PUT /api/fixed-expenses/:id` - 수정
- `DELETE /api/fixed-expenses/:id` - 삭제

### 예산
- `GET /api/budget` - 전체 조회

### 수입내역
- `GET /api/income` - 전체 조회

### 대시보드
- `GET /api/dashboard` - 통계 데이터

## 🔧 로컬 개발

```bash
# 의존성 설치
npm install

# .env 파일 생성
cp .env.example .env
# DATABASE_URL 수정

# 개발 서버 실행
npm run dev
```

## ⚠️ 주의사항

### Render 무료 플랜 제한:
- **PostgreSQL**: 90일 후 삭제 (백업 후 재생성 필요)
- **Web Service**: 15분 비활성 시 sleep (첫 요청 시 깨어남, ~30초 소요)
- **대역폭**: 100GB/월

### Sleep 모드 해결:
- 매 14분마다 자동 ping (별도 서비스 사용 or cron-job.org)
- 또는 유료 플랜 사용 ($7/월)

## 📊 데이터 마이그레이션

Google Sheets → PostgreSQL 이전:
```bash
# 별도 스크립트 제공 예정
node migrate-from-sheets.js
```

## 🔐 보안

- 환경변수로 DB 정보 관리
- CORS 설정으로 프론트엔드만 허용
- SQL Injection 방지 (Parameterized Queries)

## 📞 문의

문제 발생 시 GitHub Issues 등록
