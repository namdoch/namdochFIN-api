# 🚀 남도교회 재정관리 시스템 - Render 배포 가이드

## 📦 프로젝트 구조

```
namdochFIN/                    ← 프론트엔드 (기존)
├── index.html
├── style.css
└── app.js

namdochFIN-api/                ← 백엔드 (새로 만들기)
├── package.json
├── server.js
├── schema.sql
├── .env.example
├── .gitignore
└── README.md
```

---

## 🎯 전체 배포 순서

### 1️⃣ 백엔드 GitHub 리포지토리 생성

```bash
# 로컬에 backend 폴더 생성
mkdir namdochFIN-api
cd namdochFIN-api

# 다운로드 받은 백엔드 파일들 복사
# - package.json
# - server.js
# - schema.sql
# - .env.example
# - .gitignore
# - README.md

# Git 초기화
git init
git add .
git commit -m "Initial commit: 남도교회 재정관리 API 서버"
git branch -M main

# GitHub에서 새 리포지토리 생성 (namdochFIN-api)
git remote add origin https://github.com/YOUR_USERNAME/namdochFIN-api.git
git push -u origin main
```

---

### 2️⃣ Render PostgreSQL 생성

1. **Render 대시보드** 접속: https://dashboard.render.com
2. **New +** → **PostgreSQL** 클릭
3. 설정:
   ```
   Name: namdoch-finance-db
   Database: namdoch_finance
   User: (자동생성)
   Region: Singapore (Southeast Asia)
   Plan: Free
   ```
4. **Create Database** 클릭
5. ⚠️ **Internal Database URL** 복사 저장!
   ```
   postgresql://namdoch_finance_user:xxxxx@dpg-xxxxx/namdoch_finance
   ```

---

### 3️⃣ 데이터베이스 스키마 생성

#### 방법 1: Render 웹 쉘 사용 (추천)

1. PostgreSQL 대시보드 → **Shell** 탭
2. `schema.sql` 파일 내용 전체 복사
3. 웹 쉘에 붙여넣기 → Enter

#### 방법 2: 로컬 PSQL 사용

```bash
# PSQL 설치되어 있다면
psql <복사한_Internal_Database_URL>

# 스키마 실행
\i schema.sql
```

---

### 4️⃣ Render Web Service 생성 (백엔드 API)

1. **New +** → **Web Service** 클릭
2. **Connect a repository** → GitHub 연결
3. `namdochFIN-api` 리포지토리 선택
4. 설정:
   ```
   Name: namdoch-finance-api
   Region: Singapore (Southeast Asia)
   Branch: main
   Root Directory: (비워두기)
   Runtime: Node
   Build Command: npm install
   Start Command: npm start
   Plan: Free
   ```
5. **Environment Variables** 추가:
   - Key: `DATABASE_URL`
   - Value: (2단계에서 복사한 Internal Database URL)
   
   - Key: `NODE_ENV`
   - Value: `production`

6. **Create Web Service** 클릭

7. ⏳ 배포 완료 대기 (1-2분)

8. ✅ 생성된 URL 확인:
   ```
   https://namdoch-finance-api.onrender.com
   ```

9. 테스트:
   - 브라우저에서 `https://namdoch-finance-api.onrender.com` 접속
   - `{"status":"OK",...}` 확인
   - `https://namdoch-finance-api.onrender.com/api/expenses` 접속
   - `{"success":true,"data":[]}` 확인

---

### 5️⃣ 프론트엔드 수정

#### `app.js` 파일 수정

```javascript
// 맨 위에 API URL 추가
const API_URL = 'https://namdoch-finance-api.onrender.com/api';

// 예시: 지출내역 로딩 함수 수정
async function loadExpenses() {
    try {
        const response = await fetch(`${API_URL}/expenses`);
        const result = await response.json();
        
        if (result.success) {
            // 데이터 표시
            displayExpenses(result.data);
        }
    } catch (error) {
        console.error('Error:', error);
    }
}

// 예시: 지출 추가 함수 수정
async function addExpense(data) {
    try {
        const response = await fetch(`${API_URL}/expenses`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });
        
        const result = await response.json();
        
        if (result.success) {
            alert('추가 완료!');
            await loadExpenses();
        }
    } catch (error) {
        console.error('Error:', error);
    }
}
```

---

### 6️⃣ 프론트엔드 배포 (Render Static Site)

1. 프론트엔드 GitHub 업데이트:
```bash
cd namdochFIN
git add .
git commit -m "API URL 변경: Render 백엔드 연결"
git push
```

2. Render 대시보드:
   - **New +** → **Static Site**
   - GitHub 리포지토리: `namdochFIN` 선택
   - 설정:
     ```
     Name: namdoch-finance-web
     Branch: main
     Build Command: (비워두기)
     Publish Directory: (비워두기 또는 .)
     ```
   - **Create Static Site**

3. 배포 완료 후 URL 확인:
   ```
   https://namdoch-finance-web.onrender.com
   ```

---

## ✅ 완료 체크리스트

- [ ] PostgreSQL 데이터베이스 생성 완료
- [ ] 스키마(테이블) 생성 완료
- [ ] 백엔드 API 서버 배포 완료
- [ ] API 테스트 (https://...onrender.com/api/expenses) 성공
- [ ] 프론트엔드 app.js 수정 완료
- [ ] 프론트엔드 배포 완료
- [ ] 전체 시스템 테스트 완료

---

## 🎊 결과

### 속도 비교:
- **Google Sheets**: 2-5초 ❌
- **Render + PostgreSQL**: 100-300ms ✅ (10-20배 빠름!)

### 최종 구조:
```
사용자 브라우저
    ↓
Render Static Site (프론트엔드)
https://namdoch-finance-web.onrender.com
    ↓
Render Web Service (백엔드 API)
https://namdoch-finance-api.onrender.com
    ↓
Render PostgreSQL (데이터베이스)
```

---

## ⚠️ 주의사항

### Render 무료 플랜:
1. **PostgreSQL 90일 제한**:
   - 90일마다 데이터 백업 필요
   - 백업 방법: PostgreSQL 대시보드 → Export
   - 재생성 후 백업 파일 Import

2. **Web Service Sleep 모드**:
   - 15분 비활성 시 sleep
   - 첫 요청 시 30초 소요 (이후 정상)
   - 해결: 매 14분마다 ping (https://cron-job.org 사용)

3. **대역폭 제한**:
   - 100GB/월
   - 교회 규모면 충분

---

## 🔄 데이터 마이그레이션

Google Sheets → PostgreSQL 이전:

```bash
# 별도 마이그레이션 스크립트 필요 시 요청하세요!
```

---

## 🆘 문제 해결

### API 서버가 503 에러:
- Render 대시보드 → Logs 확인
- Environment Variables의 DATABASE_URL 확인

### CORS 에러:
- `server.js`에서 CORS 설정 확인
- 프론트엔드 URL이 허용되어 있는지 확인

### 데이터가 안 보임:
- `schema.sql` 실행했는지 확인
- PostgreSQL 접속해서 테이블 확인:
  ```sql
  \dt  -- 테이블 목록
  SELECT * FROM expenses LIMIT 5;
  ```

---

## 📞 완료!

모든 단계가 완료되면:
1. ✅ 엄청 빠른 속도
2. ✅ 안정적인 데이터베이스
3. ✅ 확장 가능한 구조

질문 있으면 언제든지 물어보세요! 🚀
