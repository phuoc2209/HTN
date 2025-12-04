# HTN Microservices

Hệ thống HTN đã được chuyển đổi sang kiến trúc microservices.

## 🏗️ Kiến trúc

```
┌─────────────┐
│  Frontend   │
│   (React)   │
└──────┬──────┘
       │
       ▼
┌─────────────────┐
│   API Gateway   │
│    (Port 3000)  │
└────────┬────────┘
         │
    ┌────┴────┬───────────┬─────────────┬────────────┐
    ▼         ▼           ▼             ▼            ▼
┌────────┐ ┌────────┐ ┌──────────┐ ┌────────┐ ┌──────────┐
│  Auth  │ │ Trans  │ │Attend    │ │   HR   │ │IT Support│
│ Service│ │Service │ │Service   │ │Service │ │ Service  │
│  3001  │ │  3002  │ │  3003    │ │  3004  │ │  3005    │
└────┬───┘ └────┬───┘ └────┬─────┘ └────┬───┘ └────┬─────┘
     │          │           │            │          │
     └──────────┴───────────┴────────────┴──────────┘
                          │
                          ▼
                    ┌──────────┐
                    │  MySQL   │
                    │  3306    │
                    └──────────┘
```

## 📦 Services

### 1. API Gateway (Port 3000)
- Entry point cho tất cả requests
- Authentication middleware
- Request routing và load balancing
- Rate limiting
- Error handling

### 2. Auth Service (Port 3001)
- Authentication (login, logout)
- Password reset
- OTP management
- User profile

### 3. Transactions Service (Port 3002)
- Transaction management
- Projects
- Reports
- Rules và approvals

### 4. Attendance Service (Port 3003)
- Chấm công (check-in/check-out)
- Ca làm việc (shifts)
- Nghỉ phép (leaves)
- Lương (payroll)
- Tuân thủ (compliance)

### 5. HR Service (Port 3004)
- Quản lý nhân viên
- Đánh giá hiệu suất
- Khen thưởng và kỷ luật
- Đào tạo

### 6. IT Support Service (Port 3005)
- Tickets
- Knowledge base
- Master data

## 🚀 Cách chạy

### Development

1. **API Gateway:**
```bash
cd services/api-gateway
npm install
npm run dev
```

2. **Services:**
```bash
cd services/[service-name]
npm install
npm run dev
```

### Docker Compose (Recommended)

```bash
# Từ thư mục gốc
docker-compose up -d
```

## 📁 Cấu trúc thư mục

```
services/
├── api-gateway/          # API Gateway service
│   ├── server.js
│   ├── package.json
│   └── Dockerfile
├── auth-service/         # Authentication service
│   ├── server.js
│   ├── controllers/
│   ├── routes/
│   ├── config/
│   ├── package.json
│   └── Dockerfile
├── transactions-service/ # Transactions service
├── attendance-service/   # Attendance service
├── hr-service/          # HR service
├── itsupport-service/   # IT Support service
└── shared/              # Shared utilities
    ├── utils/
    │   ├── logger.js
    │   ├── jwt.js
    │   └── errorHandler.js
    ├── middlewares/
    │   ├── authMiddleware.js
    │   └── validation.js
    └── models/          # Shared database models
```

## 🔧 Environment Variables

Mỗi service cần file `.env`:

```env
# Database
DB_HOST=mysql
DB_PORT=3306
DB_NAME=htn_cashflow
DB_USER=htn_user
DB_PASSWORD=rootpassword

# JWT
JWT_SECRET=your-secret-key-change-in-production
JWT_EXPIRES_IN=8h

# Service
PORT=3001
SERVICE_NAME=auth-service
NODE_ENV=development
LOG_LEVEL=info
```

## 📚 Tài liệu

- `MICROSERVICES_MIGRATION.md` - Tổng quan về kiến trúc
- `COMPLETE_MIGRATION_GUIDE.md` - Hướng dẫn chi tiết
- `MIGRATION_SUMMARY.md` - Tóm tắt migration

## ✅ Đã hoàn thành

- [x] API Gateway
- [x] Shared packages (utils, middlewares)
- [x] Error handling cải thiện
- [x] Validation cải thiện
- [x] Logging system (Winston)
- [x] Auth Service (cấu trúc)
- [x] Docker Compose

## ⏳ Cần hoàn thiện

- [ ] Copy và update các services còn lại
- [ ] Copy models sang shared
- [ ] Test tất cả endpoints
- [ ] CI/CD pipeline
- [ ] Monitoring và logging (production)

## 🔐 Security

- JWT authentication
- Role-based access control (RBAC)
- Rate limiting
- Helmet security headers
- CORS configuration

## 📊 Monitoring

- Winston logging (file-based)
- Structured logging với metadata
- Error tracking
- Health check endpoints (`/health`)

## 🐳 Docker

Tất cả services có Dockerfile và được định nghĩa trong `docker-compose.yml`:

```bash
docker-compose up -d        # Start all services
docker-compose down         # Stop all services
docker-compose logs -f      # View logs
docker-compose ps           # Check status
```

## 🔍 Health Checks

Mỗi service có endpoint `/health`:

```bash
curl http://localhost:3001/health
curl http://localhost:3002/health
# ... etc
```

## 📝 Notes

- Tất cả services chia sẻ cùng database (hybrid approach)
- Có thể tách database per service khi cần scale
- Frontend gọi API Gateway tại port 3000
- Logs được ghi vào `logs/` directory










