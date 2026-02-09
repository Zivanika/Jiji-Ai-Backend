# Jiji Learning Platform - Backend Service

A Node.js/Express backend service integrated with Supabase for a learning platform that helps users find relevant educational content through an AI-powered query system.

## ✨ Features

- **AI-Powered Query System**: Ask questions and get intelligent responses with relevant resources
- **Resource Management**: Store and retrieve learning materials (presentations, videos, PDFs)
- **Supabase Integration**: Full integration with Supabase for database, auth, and storage
- **Row Level Security (RLS)**: Secure data access with Postgres RLS policies
- **Input Validation**: Comprehensive request validation using express-validator
- **Error Handling**: Centralized error handling with detailed logging
- **Security Best Practices**: Helmet.js, CORS, input sanitization
- **Query Analytics**: Track user queries for insights and improvements

## 🛠️ Tech Stack

- **Runtime**: Node.js (ES Modules)
- **Framework**: Express.js
- **Database**: PostgreSQL (via Supabase)
- **ORM/Client**: @supabase/supabase-js
- **Validation**: express-validator
- **Security**: helmet, cors
- **Environment**: dotenv


## 🚀 Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- Supabase account and project

### Installation

1. **Clone the repository**
```bash
git clone <repository-url>
cd jiji-ai-backend
```

2. **Install dependencies**
```bash
npm install
```

3. **Set up environment variables**
```bash
cp .env.example .env
```

Edit `.env` and add your Supabase credentials:
```env
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
PORT=8000
NODE_ENV=development
```

4. **Set up Supabase database**

Run the SQL schema in your Supabase SQL editor:
```bash
# Copy the contents of supabase/schema.sql
# Paste and run in Supabase SQL Editor
```

This will:
- Create all necessary tables (profiles, resources, queries, query_feedback)
- Set up Row Level Security (RLS) policies
- Insert sample data
- Create helper functions

5. **Start the server**
```bash
# Development (with auto-restart)
npm run dev

# Production
npm start
```

The server will start on `http://localhost:8000`

## 📚 API Documentation

### Base URL
```
http://localhost:8000/api
```

### Endpoints

#### 1. Ask Jiji (Main Query Endpoint)

**Endpoint**: `POST /api/ask-jiji`

**Description**: Submit a query and receive an AI-generated response with relevant learning resources.

**Request Body**:
```json
{
  "query": "Explain RAG",
  "userId": "uuid-optional",
  "sessionId": "session-id-optional"
}
```

**Validation Rules**:
- `query`: Required, 3-500 characters, alphanumeric with basic punctuation
- `userId`: Optional, valid UUID
- `sessionId`: Optional, string max 100 chars

**Response** (200 OK):
```json
{
  "success": true,
  "data": {
    "answer": "RAG, or Retrieval-Augmented Generation...",
    "title": "Understanding RAG",
    "confidence": 0.95,
    "resources": {
      "presentations": [
        {
          "id": "uuid",
          "title": "Introduction to RAG",
          "description": "Comprehensive presentation...",
          "url": "https://...",
          "thumbnail": "https://...",
          "pageCount": 25,
          "tags": ["AI", "RAG", "LLM"]
        }
      ],
      "videos": [
        {
          "id": "uuid",
          "title": "RAG Explained - Video Tutorial",
          "description": "15-minute video...",
          "url": "https://...",
          "thumbnail": "https://...",
          "duration": 900,
          "tags": ["AI", "RAG", "Tutorial"]
        }
      ],
      "other": []
    },
    "metadata": {
      "totalResourcesFound": 4,
      "responseGeneratedAt": "2024-02-09T10:30:00Z"
    }
  },
  "meta": {
    "processingTimeMs": 523,
    "timestamp": "2024-02-09T10:30:00Z"
  }
}
```

**Error Response** (400 Bad Request):
```json
{
  "success": false,
  "errors": [
    {
      "field": "query",
      "message": "Query is required"
    }
  ]
}
```

#### 2. Health Check

**Endpoint**: `GET /api/health`

**Description**: Check if the server is running.

**Response** (200 OK):
```json
{
  "success": true,
  "data": {
    "status": "healthy",
    "timestamp": "2024-02-09T10:30:00Z",
    "uptime": 3600,
    "environment": "development"
  }
}
```

### Error Codes

| Code | Description |
|------|-------------|
| 200 | Success |
| 400 | Bad Request (validation error) |
| 401 | Unauthorized |
| 404 | Not Found |
| 409 | Conflict (duplicate resource) |
| 500 | Internal Server Error |

## 🗄️ Database Schema

### Tables

#### 1. `profiles`
User profile information linked to Supabase Auth.

```sql
- id: UUID (PK)
- user_id: UUID (FK → auth.users)
- email: TEXT (UNIQUE)
- full_name: TEXT
- role: TEXT (learner/educator/admin)
- created_at: TIMESTAMP
- updated_at: TIMESTAMP
```

#### 2. `resources`
Learning resources (presentations, videos, PDFs).

```sql
- id: UUID (PK)
- title: TEXT
- description: TEXT
- type: TEXT (ppt/video/pdf/other)
- topic: TEXT
- tags: TEXT[]
- file_url: TEXT
- storage_path: TEXT
- thumbnail_url: TEXT
- duration_seconds: INTEGER
- page_count: INTEGER
- created_by: UUID (FK → profiles)
- is_public: BOOLEAN
- view_count: INTEGER
- created_at: TIMESTAMP
- updated_at: TIMESTAMP
```

#### 3. `queries`
User queries and responses for analytics.

```sql
- id: UUID (PK)
- user_id: UUID (FK → profiles)
- query_text: TEXT
- response_text: TEXT
- matched_resources: UUID[]
- session_id: TEXT
- ip_address: INET
- user_agent: TEXT
- response_time_ms: INTEGER
- was_successful: BOOLEAN
- created_at: TIMESTAMP
```

#### 4. `query_feedback`
User feedback on query responses.

```sql
- id: UUID (PK)
- query_id: UUID (FK → queries)
- user_id: UUID (FK → profiles)
- rating: INTEGER (1-5)
- feedback_text: TEXT
- created_at: TIMESTAMP
```

## 🔒 Security & RLS

### Row Level Security (RLS)

All tables have RLS enabled. Here's how it works:

#### Profiles Table
```sql
-- Users can view their own profile
CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  USING (auth.uid() = user_id);

-- Users can update their own profile
CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = user_id);
```

#### Resources Table
```sql
-- Anyone can view public resources
CREATE POLICY "Anyone can view public resources"
  ON resources FOR SELECT
  USING (is_public = true OR auth.uid() = created_by);

-- Authenticated users can create resources
CREATE POLICY "Authenticated users can create resources"
  ON resources FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL);

-- Users can modify only their own resources
CREATE POLICY "Users can update own resources"
  ON resources FOR UPDATE
  USING (auth.uid() = created_by);
```

#### Queries Table
```sql
-- Users can view their own queries
CREATE POLICY "Users can view own queries"
  ON queries FOR SELECT
  USING (auth.uid() IN (SELECT user_id FROM profiles WHERE id = queries.user_id));
```

### Security Features

1. **Helmet.js**: Sets secure HTTP headers
2. **CORS**: Configured to allow specific origins
3. **Input Validation**: All inputs sanitized and validated
4. **Environment Variables**: Secrets stored in .env (not in code)
5. **SQL Injection Prevention**: Parameterized queries via Supabase client
6. **Rate Limiting**: Can be added with express-rate-limit

## 🧪 Testing

### Manual Testing with cURL

**Test Ask Jiji endpoint**:
```bash
curl -X POST http://localhost:3000/api/ask-jiji \
  -H "Content-Type: application/json" \
  -d '{
    "query": "Explain RAG",
    "sessionId": "test-session-123"
  }'
```
**Test Health Check**:
```bash
curl http://localhost:3000/api/health
```

## 🚧 Future Improvements

If I had more time, here are the improvements I would make:

### 1. **Real AI Integration**
- Replace mocked AI service with actual LLM (OpenAI, Anthropic Claude, etc.)
- Add caching layer for repeated queries

### 2. **Enhanced Security**
- Add rate limiting (express-rate-limit)

### 3. **Storage Integration**
- Actual file upload to Supabase Storage
- Generate thumbnails for videos/presentations
- Implement file versioning
- Add CDN for faster delivery

### 4. **API Enhancements**
- GraphQL endpoint option
- Websocket support for real-time updates
- Pagination with cursor-based navigation
- Advanced filtering and sorting
- API versioning (v1, v2)

### 5. **User Features**
- Learning progress tracking
- Bookmarks and favorites
- Social features (share, comment)