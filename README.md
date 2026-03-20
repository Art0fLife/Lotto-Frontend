# README Frontend

## Next.js Frontend

### โครงสร้าง

```
frontend/
├── src/
│   ├── app/              # App Router
│   │   ├── layout.tsx    # Root layout
│   │   ├── page.tsx      # Home page
│   │   └── globals.css   # Global styles
│   └── lib/
│       └── api.ts        # API utility
├── Dockerfile
├── package.json
├── next.config.js
└── tsconfig.json
```

### การพัฒนา

#### Local Development (ไม่ใช้ Docker)

```bash
# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Run development server
npm run dev

# Build for production
npm run build

# Run production server
npm run start
```

#### Docker Development

```bash
# From root directory
docker-compose up frontend
```

### การเรียก API

ใช้ `api` utility จาก `src/lib/api.ts`:

```typescript
import api from '@/lib/api';

// GET request
const response = await api.get('/endpoint');

// POST request
const response = await api.post('/endpoint', { data: 'value' });

// PUT request
const response = await api.put('/endpoint/1', { data: 'value' });

// DELETE request
const response = await api.delete('/endpoint/1');
```

### สร้างหน้าใหม่

Next.js App Router ใช้ file-based routing:

```
src/app/
├── page.tsx              # / (home page)
├── about/
│   └── page.tsx         # /about
└── users/
    ├── page.tsx         # /users
    └── [id]/
        └── page.tsx     # /users/:id
```

ตัวอย่าง:

```typescript
// src/app/users/page.tsx
'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';

export default function UsersPage() {
  const [users, setUsers] = useState([]);

  useEffect(() => {
    api.get('/users')
      .then(response => setUsers(response.data))
      .catch(error => console.error(error));
  }, []);

  return (
    <main>
      <h1>Users</h1>
      {users.map(user => (
        <div key={user.id}>{user.name}</div>
      ))}
    </main>
  );
}
```

### Environment Variables

```env
NEXT_PUBLIC_API_URL=http://localhost:3001
```

**หมายเหตุ:** ตัวแปรที่ต้องการใช้ในฝั่ง client ต้องขึ้นต้นด้วย `NEXT_PUBLIC_`

### Styling

- ใช้ CSS Modules สำหรับ component-specific styles
- ใช้ `globals.css` สำหรับ global styles
- สามารถใช้ Tailwind CSS หรือ styled-components เพิ่มเติมได้

### Static Assets

วาง assets ไว้ใน `public/` directory:

```
public/
├── images/
│   └── logo.png
└── favicon.ico
```

ใช้งาน:

```typescript
<img src="/images/logo.png" alt="Logo" />
```

### Deployment

```bash
# Build production
npm run build

# Start production server
npm run start
```
