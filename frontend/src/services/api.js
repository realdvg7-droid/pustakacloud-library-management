import { INITIAL_STORE } from '../data/libraryDefaults';

const API_BASE = import.meta.env.VITE_API_URL || '';

// Deep clone in-memory dictionary (tanpa database) untuk fallback saat front-end dijalankan standalone di Vercel
let localDict = JSON.parse(JSON.stringify(INITIAL_STORE));

function nextId(dict, prefix) {
  const nums = Object.keys(dict)
    .map((k) => parseInt(k.replace(`${prefix}-`, ''), 10))
    .filter((n) => !Number.isNaN(n));
  const max = nums.length ? Math.max(...nums) : 0;
  return `${prefix}-${String(max + 1).padStart(3, '0')}`;
}

function enrichLoan(loan) {
  const member = localDict.members[loan.memberId];
  const book = localDict.books[loan.bookId];
  return {
    ...loan,
    memberName: member ? member.name : 'Anggota Dihapus',
    memberNim: member ? member.nim : '-',
    bookTitle: book ? book.title : 'Buku Dihapus',
  };
}

async function tryHttp(path, options = {}) {
  if (!API_BASE) return null;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 2200);
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
      signal: controller.signal,
      ...options,
    });
    clearTimeout(timer);
    const json = await res.json();
    if (!res.ok) {
      throw new Error(json.error || `HTTP ${res.status}`);
    }
    return { mode: 'http', payload: json };
  } catch (err) {
    clearTimeout(timer);
    if (err.name === 'AbortError' || err instanceof TypeError) {
      return null; // backend offline -> fallback ke JSON/Dict store
    }
    throw err;
  }
}

export const libraryApi = {
  async fetchAll() {
    const remote = await tryHttp('/api/books');
    if (remote) {
      const [mRes, lRes] = await Promise.all([tryHttp('/api/members'), tryHttp('/api/loans')]);
      return {
        mode: 'HTTP Backend API',
        books: remote.payload.data,
        members: mRes.payload.data,
        loans: lRes.payload.data,
      };
    }
    return {
      mode: 'JSON/Dict Store (Client Edge)',
      books: Object.values(localDict.books),
      members: Object.values(localDict.members).map(({ password: _p, ...m }) => m),
      loans: Object.values(localDict.loans).map(enrichLoan),
    };
  },

  async createBook(book) {
    const remote = await tryHttp('/api/books', { method: 'POST', body: JSON.stringify(book) });
    if (remote) return remote.payload.data;
    const id = nextId(localDict.books, 'BK');
    const stock = Math.max(1, Number(book.totalStock || 1));
    const created = {
      id,
      title: book.title.trim(),
      author: book.author.trim(),
      isbn: book.isbn?.trim() || `978-${Math.floor(1000000000 + Math.random() * 8999999999)}`,
      category: book.category?.trim() || 'Umum',
      year: Number(book.year || 2026),
      totalStock: stock,
      availableStock: stock,
    };
    localDict.books[id] = created;
    return created;
  },

  async updateBook(id, patch) {
    const remote = await tryHttp(`/api/books/${id}`, { method: 'PUT', body: JSON.stringify(patch) });
    if (remote) return remote.payload.data;
    const prev = localDict.books[id];
    const totalStock = Number(patch.totalStock ?? prev.totalStock);
    const diff = totalStock - prev.totalStock;
    const updated = {
      ...prev,
      ...patch,
      totalStock,
      availableStock: Math.max(0, Math.min(totalStock, prev.availableStock + diff)),
    };
    localDict.books[id] = updated;
    return updated;
  },

  async deleteBook(id) {
    const remote = await tryHttp(`/api/books/${id}`, { method: 'DELETE' });
    if (remote) return;
    delete localDict.books[id];
  },

  async createMember(member) {
    const remote = await tryHttp('/api/members', { method: 'POST', body: JSON.stringify(member) });
    if (remote) return remote.payload.data;
    const id = nextId(localDict.members, 'MB');
    const created = {
      id,
      name: member.name.trim(),
      nim: member.nim?.trim() || '-',
      email: member.email.trim(),
      password: member.password || 'password123',
      role: member.role || 'Member',
      joinedAt: new Date().toISOString().slice(0, 10),
    };
    localDict.members[id] = created;
    return created;
  },

  async updateMember(id, patch) {
    const remote = await tryHttp(`/api/members/${id}`, { method: 'PUT', body: JSON.stringify(patch) });
    if (remote) return remote.payload.data;
    localDict.members[id] = { ...localDict.members[id], ...patch };
    return localDict.members[id];
  },

  async deleteMember(id) {
    const remote = await tryHttp(`/api/members/${id}`, { method: 'DELETE' });
    if (remote) return;
    delete localDict.members[id];
  },

  async createLoan({ memberId, bookId, dueDate }) {
    const remote = await tryHttp('/api/loans', {
      method: 'POST',
      body: JSON.stringify({ memberId, bookId, dueDate }),
    });
    if (remote) return remote.payload.data;
    const book = localDict.books[bookId];
    const member = localDict.members[memberId];
    if (!member || !book) throw new Error('Anggota atau buku tidak ditemukan.');
    if (book.availableStock <= 0) throw new Error(`Stok buku "${book.title}" sedang habis.`);
    book.availableStock -= 1;
    const id = nextId(localDict.loans, 'LN');
    const today = new Date();
    const due = new Date(today.getTime() + 7 * 86400000);
    const created = {
      id,
      memberId,
      bookId,
      borrowDate: today.toISOString().slice(0, 10),
      dueDate: dueDate || due.toISOString().slice(0, 10),
      returnDate: null,
      status: 'Dipinjam',
    };
    localDict.loans[id] = created;
    return enrichLoan(created);
  },

  async returnLoan(id) {
    const remote = await tryHttp(`/api/loans/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ status: 'Dikembalikan' }),
    });
    if (remote) return remote.payload.data;
    const loan = localDict.loans[id];
    if (!loan) throw new Error('Peminjaman tidak ditemukan.');
    if (loan.status === 'Dipinjam') {
      const book = localDict.books[loan.bookId];
      if (book && book.availableStock < book.totalStock) book.availableStock += 1;
      loan.status = 'Dikembalikan';
      loan.returnDate = new Date().toISOString().slice(0, 10);
    }
    return enrichLoan(loan);
  },

  async deleteLoan(id) {
    const remote = await tryHttp(`/api/loans/${id}`, { method: 'DELETE' });
    if (remote) return;
    const loan = localDict.loans[id];
    if (loan && loan.status === 'Dipinjam') {
      const book = localDict.books[loan.bookId];
      if (book && book.availableStock < book.totalStock) book.availableStock += 1;
    }
    delete localDict.loans[id];
  },

  async login(email, password) {
    const remote = await tryHttp('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    if (remote) return remote.payload.user;
    const found = Object.values(localDict.members).find(
      (m) => m.email.toLowerCase() === email.toLowerCase() && m.password === password
    );
    if (!found) throw new Error('Email atau password tidak sesuai.');
    const { password: _p, ...safe } = found;
    return safe;
  },

  async register({ name, nim, email, password }) {
    const remote = await tryHttp('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, nim, email, password }),
    });
    if (remote) return remote.payload.user;
    const exists = Object.values(localDict.members).some(
      (m) => m.email.toLowerCase() === email.toLowerCase()
    );
    if (exists) throw new Error('Email sudah terdaftar.');
    const id = nextId(localDict.members, 'MB');
    const created = {
      id,
      name: name.trim(),
      nim: nim?.trim() || '103112400000',
      email: email.trim(),
      password,
      role: 'Member',
      joinedAt: new Date().toISOString().slice(0, 10),
    };
    localDict.members[id] = created;
    const { password: _p, ...safe } = created;
    return safe;
  },
};
