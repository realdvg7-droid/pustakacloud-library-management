import http from 'node:http';
import { libraryStore, nextId } from './data/libraryStore.js';

const PORT = process.env.PORT || 4000;

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  });
  res.end(JSON.stringify(payload, null, 2));
}

function parseBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 1e6) {
        reject(new Error('Payload too large'));
      }
    });
    req.on('end', () => {
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error('Invalid JSON body'));
      }
    });
    req.on('error', reject);
  });
}

function enrichLoan(loan) {
  const member = libraryStore.members[loan.memberId];
  const book = libraryStore.books[loan.bookId];
  return {
    ...loan,
    memberName: member ? member.name : 'Anggota Dihapus',
    memberNim: member ? member.nim : '-',
    bookTitle: book ? book.title : 'Buku Dihapus',
  };
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    return sendJson(res, 204, {});
  }

  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const pathname = url.pathname;

  try {
    // Health & Dashboard Summary (Lintas 3 Entitas)
    if (req.method === 'GET' && pathname === '/api/health') {
      return sendJson(res, 200, {
        status: 'ok',
        service: 'PustakaCloud HTTP Backend (JSON/Dict Store)',
        timestamp: new Date().toISOString(),
      });
    }

    if (req.method === 'GET' && pathname === '/api/dashboard') {
      const books = Object.values(libraryStore.books);
      const members = Object.values(libraryStore.members);
      const loans = Object.values(libraryStore.loans);
      const activeLoans = loans.filter((l) => l.status === 'Dipinjam');
      const totalStock = books.reduce((sum, b) => sum + b.totalStock, 0);
      const availableStock = books.reduce((sum, b) => sum + b.availableStock, 0);

      return sendJson(res, 200, {
        stats: {
          totalTitles: books.length,
          totalStock,
          availableStock,
          totalMembers: members.length,
          activeLoans: activeLoans.length,
          returnedLoans: loans.length - activeLoans.length,
        },
        recentLoans: loans.slice(-5).reverse().map(enrichLoan),
      });
    }

    // AUTH: Login & Register (menggunakan entitas Members)
    if (req.method === 'POST' && pathname === '/api/auth/login') {
      const { email, password } = await parseBody(req);
      const found = Object.values(libraryStore.members).find(
        (m) => m.email.toLowerCase() === String(email || '').toLowerCase() && m.password === password
      );
      if (!found) {
        return sendJson(res, 401, { error: 'Email atau password tidak sesuai.' });
      }
      const { password: _hidden, ...safeMember } = found;
      return sendJson(res, 200, { message: 'Login berhasil', user: safeMember });
    }

    if (req.method === 'POST' && pathname === '/api/auth/register') {
      const { name, nim, email, password } = await parseBody(req);
      if (!name || !email || !password) {
        return sendJson(res, 400, { error: 'Nama, email, dan password wajib diisi.' });
      }
      const exists = Object.values(libraryStore.members).some(
        (m) => m.email.toLowerCase() === String(email).toLowerCase()
      );
      if (exists) {
        return sendJson(res, 409, { error: 'Email sudah terdaftar.' });
      }
      const id = nextId(libraryStore.members, 'MB');
      const created = {
        id,
        name: String(name).trim(),
        nim: String(nim || '103112400000').trim(),
        email: String(email).trim(),
        password: String(password),
        role: 'Member',
        joinedAt: new Date().toISOString().slice(0, 10),
      };
      libraryStore.members[id] = created;
      const { password: _hidden, ...safeMember } = created;
      return sendJson(res, 201, { message: 'Registrasi berhasil', user: safeMember });
    }

    // CRUD ENTITAS 1: BOOKS (/api/books)
    if (pathname === '/api/books' && req.method === 'GET') {
      return sendJson(res, 200, { data: Object.values(libraryStore.books) });
    }
    if (pathname === '/api/books' && req.method === 'POST') {
      const body = await parseBody(req);
      if (!body.title || !body.author) {
        return sendJson(res, 400, { error: 'Judul dan penulis wajib diisi.' });
      }
      const id = nextId(libraryStore.books, 'BK');
      const totalStock = Math.max(1, Number(body.totalStock || 1));
      const created = {
        id,
        title: String(body.title).trim(),
        author: String(body.author).trim(),
        isbn: String(body.isbn || `978-${Math.floor(1000000000 + Math.random() * 8999999999)}`),
        category: String(body.category || 'Umum').trim(),
        year: Number(body.year || 2026),
        totalStock,
        availableStock: body.availableStock !== undefined ? Number(body.availableStock) : totalStock,
      };
      libraryStore.books[id] = created;
      return sendJson(res, 201, { data: created });
    }
    if (pathname.startsWith('/api/books/')) {
      const id = pathname.split('/')[3];
      const existing = libraryStore.books[id];
      if (!existing) return sendJson(res, 404, { error: 'Buku tidak ditemukan.' });

      if (req.method === 'GET') return sendJson(res, 200, { data: existing });
      if (req.method === 'PUT') {
        const body = await parseBody(req);
        const updated = {
          ...existing,
          ...body,
          id,
          totalStock: body.totalStock !== undefined ? Number(body.totalStock) : existing.totalStock,
          availableStock:
            body.availableStock !== undefined ? Number(body.availableStock) : existing.availableStock,
        };
        libraryStore.books[id] = updated;
        return sendJson(res, 200, { data: updated });
      }
      if (req.method === 'DELETE') {
        delete libraryStore.books[id];
        return sendJson(res, 200, { message: `Buku ${id} dihapus.` });
      }
    }

    // CRUD ENTITAS 2: MEMBERS (/api/members)
    if (pathname === '/api/members' && req.method === 'GET') {
      const list = Object.values(libraryStore.members).map(({ password: _p, ...m }) => m);
      return sendJson(res, 200, { data: list });
    }
    if (pathname === '/api/members' && req.method === 'POST') {
      const body = await parseBody(req);
      if (!body.name || !body.email) {
        return sendJson(res, 400, { error: 'Nama dan email anggota wajib diisi.' });
      }
      const id = nextId(libraryStore.members, 'MB');
      const created = {
        id,
        name: String(body.name).trim(),
        nim: String(body.nim || '-').trim(),
        email: String(body.email).trim(),
        password: String(body.password || 'password123'),
        role: String(body.role || 'Member'),
        joinedAt: new Date().toISOString().slice(0, 10),
      };
      libraryStore.members[id] = created;
      const { password: _p, ...safe } = created;
      return sendJson(res, 201, { data: safe });
    }
    if (pathname.startsWith('/api/members/')) {
      const id = pathname.split('/')[3];
      const existing = libraryStore.members[id];
      if (!existing) return sendJson(res, 404, { error: 'Anggota tidak ditemukan.' });

      if (req.method === 'GET') {
        const { password: _p, ...safe } = existing;
        return sendJson(res, 200, { data: safe });
      }
      if (req.method === 'PUT') {
        const body = await parseBody(req);
        const updated = { ...existing, ...body, id };
        libraryStore.members[id] = updated;
        const { password: _p, ...safe } = updated;
        return sendJson(res, 200, { data: safe });
      }
      if (req.method === 'DELETE') {
        delete libraryStore.members[id];
        return sendJson(res, 200, { message: `Anggota ${id} dihapus.` });
      }
    }

    // CRUD ENTITAS 3 (MULTI-ENTITY FEATURE): LOANS (/api/loans)
    // Mengintegrasikan 3 entitas: Loans + Members + Books
    if (pathname === '/api/loans' && req.method === 'GET') {
      const enriched = Object.values(libraryStore.loans).map(enrichLoan);
      return sendJson(res, 200, { data: enriched });
    }
    if (pathname === '/api/loans' && req.method === 'POST') {
      const body = await parseBody(req);
      const member = libraryStore.members[body.memberId];
      const book = libraryStore.books[body.bookId];
      if (!member) return sendJson(res, 404, { error: 'Member tidak ditemukan.' });
      if (!book) return sendJson(res, 404, { error: 'Buku tidak ditemukan.' });
      if (book.availableStock <= 0) {
        return sendJson(res, 409, { error: `Stok buku "${book.title}" sedang habis.` });
      }

      book.availableStock -= 1;
      const id = nextId(libraryStore.loans, 'LN');
      const today = new Date();
      const due = new Date(today.getTime() + 7 * 86400000);
      const created = {
        id,
        memberId: member.id,
        bookId: book.id,
        borrowDate: body.borrowDate || today.toISOString().slice(0, 10),
        dueDate: body.dueDate || due.toISOString().slice(0, 10),
        returnDate: null,
        status: 'Dipinjam',
      };
      libraryStore.loans[id] = created;
      return sendJson(res, 201, { data: enrichLoan(created) });
    }
    if (pathname.startsWith('/api/loans/')) {
      const id = pathname.split('/')[3];
      const existing = libraryStore.loans[id];
      if (!existing) return sendJson(res, 404, { error: 'Data peminjaman tidak ditemukan.' });

      if (req.method === 'PUT') {
        const body = await parseBody(req);
        const book = libraryStore.books[existing.bookId];
        if (existing.status === 'Dipinjam' && body.status === 'Dikembalikan') {
          if (book && book.availableStock < book.totalStock) {
            book.availableStock += 1;
          }
          existing.returnDate = body.returnDate || new Date().toISOString().slice(0, 10);
          existing.status = 'Dikembalikan';
        } else {
          Object.assign(existing, body, { id });
        }
        return sendJson(res, 200, { data: enrichLoan(existing) });
      }
      if (req.method === 'DELETE') {
        if (existing.status === 'Dipinjam') {
          const book = libraryStore.books[existing.bookId];
          if (book && book.availableStock < book.totalStock) {
            book.availableStock += 1;
          }
        }
        delete libraryStore.loans[id];
        return sendJson(res, 200, { message: `Peminjaman ${id} dihapus.` });
      }
    }

    return sendJson(res, 404, { error: 'Endpoint tidak ditemukan.' });
  } catch (err) {
    return sendJson(res, 500, { error: err.message || 'Internal Server Error' });
  }
});

server.listen(PORT, () => {
  console.log(`PustakaCloud Backend HTTP Server running on http://localhost:${PORT}`);
});
