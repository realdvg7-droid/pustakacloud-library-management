/**
 * In-Memory JSON / Dictionary Store (Tanpa Database)
 * Memenuhi ketentuan Tugas-9: Minimal 3 Entitas (Books, Members, Loans) dengan CRUD lengkap
 * serta data persisten hardcoded menggunakan struktur JSON / Dictionary.
 */

export const libraryStore = {
  books: {
    'BK-001': {
      id: 'BK-001',
      title: 'Cloud Computing: Concepts, Technology & Architecture',
      author: 'Thomas Erl',
      isbn: '978-0133387520',
      category: 'Komputasi Awan',
      year: 2023,
      totalStock: 6,
      availableStock: 5,
    },
    'BK-002': {
      id: 'BK-002',
      title: 'Designing Data-Intensive Applications',
      author: 'Martin Kleppmann',
      isbn: '978-1449373320',
      category: 'Sistem Terdistribusi',
      year: 2022,
      totalStock: 4,
      availableStock: 3,
    },
    'BK-003': {
      id: 'BK-003',
      title: 'Computer Networking: A Top-Down Approach',
      author: 'James F. Kurose & Keith W. Ross',
      isbn: '978-0133594140',
      category: 'Jaringan Komputer',
      year: 2024,
      totalStock: 5,
      availableStock: 5,
    },
    'BK-004': {
      id: 'BK-004',
      title: 'Clean Architecture: A Craftsman Guide',
      author: 'Robert C. Martin',
      isbn: '978-0134494166',
      category: 'Rekayasa Perangkat Lunak',
      year: 2021,
      totalStock: 3,
      availableStock: 2,
    },
  },

  members: {
    'MB-001': {
      id: 'MB-001',
      name: 'Ikhfina Kamalia Rahmah',
      nim: '103112400090',
      email: 'ikhfina@student.telkomuniversity.ac.id',
      password: 'password123',
      role: 'Admin',
      joinedAt: '2026-09-01',
    },
    'MB-002': {
      id: 'MB-002',
      name: 'Najwa Mahira',
      nim: '103112400091',
      email: 'najwa@student.telkomuniversity.ac.id',
      password: 'password123',
      role: 'Member',
      joinedAt: '2026-09-02',
    },
    'MB-003': {
      id: 'MB-003',
      name: 'Nabila Zain',
      nim: '103112400137',
      email: 'nabila@student.telkomuniversity.ac.id',
      password: 'password123',
      role: 'Member',
      joinedAt: '2026-09-03',
    },
    'MB-004': {
      id: 'MB-004',
      name: 'Putri Kharisma Cahya Salsabillah',
      nim: '103112400226',
      email: 'putri@student.telkomuniversity.ac.id',
      password: 'password123',
      role: 'Member',
      joinedAt: '2026-09-04',
    },
  },

  loans: {
    'LN-001': {
      id: 'LN-001',
      memberId: 'MB-002',
      bookId: 'BK-001',
      borrowDate: '2026-12-01',
      dueDate: '2026-12-08',
      returnDate: null,
      status: 'Dipinjam',
    },
    'LN-002': {
      id: 'LN-002',
      memberId: 'MB-003',
      bookId: 'BK-002',
      borrowDate: '2026-12-02',
      dueDate: '2026-12-09',
      returnDate: null,
      status: 'Dipinjam',
    },
    'LN-003': {
      id: 'LN-003',
      memberId: 'MB-004',
      bookId: 'BK-004',
      borrowDate: '2026-11-25',
      dueDate: '2026-12-02',
      returnDate: null,
      status: 'Dipinjam',
    },
  },
};

export function nextId(dict, prefix) {
  const nums = Object.keys(dict)
    .map((k) => parseInt(k.replace(`${prefix}-`, ''), 10))
    .filter((n) => !Number.isNaN(n));
  const max = nums.length ? Math.max(...nums) : 0;
  return `${prefix}-${String(max + 1).padStart(3, '0')}`;
}
