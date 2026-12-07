import React, { useEffect, useMemo, useState } from 'react'
import {
  ArrowLeftRight,
  BookMarked,
  BookOpen,
  CheckCircle2,
  Database,
  Edit3,
  Plus,
  Search,
  Trash2,
  Users,
} from 'lucide-react'
import { COURSE_INFO } from '../data/libraryDefaults'
import { libraryApi } from '../services/api'

export default function Dashboard({ user, onNavigate }) {
  const [books, setBooks] = useState([])
  const [members, setMembers] = useState([])
  const [loans, setLoans] = useState([])
  const [dataMode, setDataMode] = useState('JSON/Dict Store')
  const [activeTab, setActiveTab] = useState('books')
  const [query, setQuery] = useState('')
  const [feedback, setFeedback] = useState('')
  const [errorMsg, setErrorMsg] = useState('')

  // Modals
  const [bookModal, setBookModal] = useState(null)
  const [memberModal, setMemberModal] = useState(null)
  const [loanModal, setLoanModal] = useState(false)

  // Forms
  const [bookForm, setBookForm] = useState({
    title: '',
    author: '',
    isbn: '',
    category: 'Komputasi Awan',
    year: 2026,
    totalStock: 3,
  })
  const [memberForm, setMemberForm] = useState({
    name: '',
    nim: '',
    email: '',
    role: 'Member',
  })
  const [loanForm, setLoanForm] = useState({
    memberId: '',
    bookId: '',
    dueDate: '',
  })

  const reload = async () => {
    const data = await libraryApi.fetchAll()
    setBooks(data.books)
    setMembers(data.members)
    setLoans(data.loans)
    setDataMode(data.mode)
  }

  useEffect(() => {
    reload()
  }, [])

  const notify = (msg) => {
    setErrorMsg('')
    setFeedback(msg)
    setTimeout(() => setFeedback(''), 3000)
  }

  const stats = useMemo(() => {
    const totalStock = books.reduce((acc, b) => acc + b.totalStock, 0)
    const availableStock = books.reduce((acc, b) => acc + b.availableStock, 0)
    const activeLoans = loans.filter((l) => l.status === 'Dipinjam').length
    return {
      totalTitles: books.length,
      totalStock,
      availableStock,
      totalMembers: members.length,
      activeLoans,
    }
  }, [books, members, loans])

  const filteredBooks = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return books
    return books.filter(
      (b) =>
        b.title.toLowerCase().includes(q) ||
        b.author.toLowerCase().includes(q) ||
        b.category.toLowerCase().includes(q)
    )
  }, [books, query])

  const filteredLoans = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return loans
    return loans.filter(
      (l) =>
        l.memberName.toLowerCase().includes(q) ||
        l.bookTitle.toLowerCase().includes(q) ||
        l.status.toLowerCase().includes(q)
    )
  }, [loans, query])

  const filteredMembers = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return members
    return members.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.nim.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q)
    )
  }, [members, query])

  // Handlers CRUD Buku
  const openCreateBook = () => {
    setBookForm({ title: '', author: '', isbn: '', category: 'Komputasi Awan', year: 2026, totalStock: 3 })
    setBookModal({ mode: 'create' })
  }
  const openEditBook = (b) => {
    setBookForm({
      title: b.title,
      author: b.author,
      isbn: b.isbn,
      category: b.category,
      year: b.year,
      totalStock: b.totalStock,
    })
    setBookModal({ mode: 'edit', id: b.id })
  }
  const submitBook = async (e) => {
    e.preventDefault()
    try {
      if (bookModal.mode === 'create') {
        await libraryApi.createBook(bookForm)
        notify('Buku baru berhasil ditambahkan.')
      } else {
        await libraryApi.updateBook(bookModal.id, bookForm)
        notify('Data buku berhasil diperbarui.')
      }
      setBookModal(null)
      await reload()
    } catch (err) {
      setErrorMsg(err.message)
    }
  }
  const removeBook = async (id) => {
    await libraryApi.deleteBook(id)
    notify('Buku berhasil dihapus.')
    await reload()
  }

  // Handlers CRUD Anggota
  const openCreateMember = () => {
    setMemberForm({ name: '', nim: '', email: '', role: 'Member' })
    setMemberModal({ mode: 'create' })
  }
  const openEditMember = (m) => {
    setMemberForm({ name: m.name, nim: m.nim, email: m.email, role: m.role })
    setMemberModal({ mode: 'edit', id: m.id })
  }
  const submitMember = async (e) => {
    e.preventDefault()
    try {
      if (memberModal.mode === 'create') {
        await libraryApi.createMember(memberForm)
        notify('Anggota baru berhasil ditambahkan.')
      } else {
        await libraryApi.updateMember(memberModal.id, memberForm)
        notify('Data anggota berhasil diperbarui.')
      }
      setMemberModal(null)
      await reload()
    } catch (err) {
      setErrorMsg(err.message)
    }
  }
  const removeMember = async (id) => {
    await libraryApi.deleteMember(id)
    notify('Anggota berhasil dihapus.')
    await reload()
  }

  // Handlers CRUD Peminjaman (Lintas 3 Entitas)
  const openCreateLoan = () => {
    const availBook = books.find((b) => b.availableStock > 0)
    const defaultDue = new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10)
    setLoanForm({
      memberId: members[0]?.id || '',
      bookId: availBook?.id || books[0]?.id || '',
      dueDate: defaultDue,
    })
    setLoanModal(true)
  }
  const submitLoan = async (e) => {
    e.preventDefault()
    try {
      await libraryApi.createLoan(loanForm)
      notify('Peminjaman dicatat & stok tersedia otomatis berkurang.')
      setLoanModal(false)
      await reload()
    } catch (err) {
      setErrorMsg(err.message)
    }
  }
  const handleReturnLoan = async (id) => {
    await libraryApi.returnLoan(id)
    notify('Buku dikembalikan & stok tersedia otomatis bertambah.')
    await reload()
  }
  const removeLoan = async (id) => {
    await libraryApi.deleteLoan(id)
    notify('Riwayat peminjaman dihapus.')
    await reload()
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="eyebrow">
            <Database size={14} /> {dataMode} · Kelompok {COURSE_INFO.group}
          </div>
          <h1 className="page-title">
            {user ? `Halo, ${user.name}` : 'Dashboard Manajemen Perpustakaan'}
          </h1>
          <p className="page-desc">
            Sistem Library Management berbasis arsitektur Cloud (Tugas 9–12) dengan 3 entitas CRUD
            (Buku, Anggota, Peminjaman) tanpa database menggunakan struktur JSON/Dictionary.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button className="btn" onClick={() => onNavigate('/profil-anggota')}>
            <Users size={16} /> Profil Anggota
          </button>
          <button className="btn btn-primary" onClick={openCreateLoan}>
            <ArrowLeftRight size={16} /> Pinjam Buku
          </button>
        </div>
      </div>

      {feedback && (
        <div className="alert alert-success">
          <CheckCircle2 size={16} /> {feedback}
        </div>
      )}
      {errorMsg && <div className="alert alert-error">{errorMsg}</div>}

      {/* KPI Summary */}
      <div className="kpi-grid">
        <div className="card">
          <div className="kpi-top">
            <span className="kpi-label">Judul Koleksi Buku</span>
            <span className="kpi-icon"><BookOpen size={18} /></span>
          </div>
          <div className="kpi-value">{stats.totalTitles}</div>
          <div className="kpi-meta">{stats.totalStock} total eksemplar</div>
        </div>
        <div className="card">
          <div className="kpi-top">
            <span className="kpi-label">Buku Tersedia</span>
            <span className="kpi-icon" style={{ color: '#6ee7b7', background: 'rgba(16,185,129,0.16)' }}>
              <BookMarked size={18} />
            </span>
          </div>
          <div className="kpi-value">{stats.availableStock}</div>
          <div className="kpi-meta">Siap dipinjam anggota</div>
        </div>
        <div className="card">
          <div className="kpi-top">
            <span className="kpi-label">Peminjaman Aktif</span>
            <span className="kpi-icon" style={{ color: '#fcd34d', background: 'rgba(245,158,11,0.16)' }}>
              <ArrowLeftRight size={18} />
            </span>
          </div>
          <div className="kpi-value">{stats.activeLoans}</div>
          <div className="kpi-meta">Transaksi berstatus Dipinjam</div>
        </div>
        <div className="card">
          <div className="kpi-top">
            <span className="kpi-label">Total Anggota</span>
            <span className="kpi-icon" style={{ color: '#fda4af', background: 'rgba(225,29,72,0.16)' }}>
              <Users size={18} />
            </span>
          </div>
          <div className="kpi-value">{stats.totalMembers}</div>
          <div className="kpi-meta">Terdaftar di JSON/Dict Store</div>
        </div>
      </div>

      {/* Main CRUD Panel */}
      <div className="card">
        <div className="toolbar">
          <div className="pill-tabs">
            <button
              className={`pill-tab ${activeTab === 'books' ? 'active' : ''}`}
              onClick={() => setActiveTab('books')}
            >
              <BookOpen size={15} /> Katalog Buku ({books.length})
            </button>
            <button
              className={`pill-tab ${activeTab === 'loans' ? 'active' : ''}`}
              onClick={() => setActiveTab('loans')}
            >
              <ArrowLeftRight size={15} /> Peminjaman ({loans.length})
            </button>
            <button
              className={`pill-tab ${activeTab === 'members' ? 'active' : ''}`}
              onClick={() => setActiveTab('members')}
            >
              <Users size={15} /> Anggota ({members.length})
            </button>
          </div>

          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', flex: '1 1 300px', justifyContent: 'flex-end' }}>
            <div className="search-wrap" style={{ maxWidth: '300px' }}>
              <Search size={15} />
              <input
                className="input"
                type="text"
                placeholder="Cari judul, penulis, nama, atau status..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            {activeTab === 'books' && (
              <button className="btn btn-primary" onClick={openCreateBook}>
                <Plus size={15} /> Tambah Buku
              </button>
            )}
            {activeTab === 'loans' && (
              <button className="btn btn-primary" onClick={openCreateLoan}>
                <Plus size={15} /> Catat Peminjaman
              </button>
            )}
            {activeTab === 'members' && (
              <button className="btn btn-primary" onClick={openCreateMember}>
                <Plus size={15} /> Tambah Anggota
              </button>
            )}
          </div>
        </div>

        {/* TAB: BOOKS */}
        {activeTab === 'books' && (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Judul & Penulis</th>
                  <th>Kategori</th>
                  <th>ISBN</th>
                  <th>Stok</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filteredBooks.map((b) => (
                  <tr key={b.id}>
                    <td className="mono">{b.id}</td>
                    <td>
                      <div style={{ fontWeight: 700 }}>{b.title}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                        {b.author} ({b.year})
                      </div>
                    </td>
                    <td><span className="badge badge-info">{b.category}</span></td>
                    <td className="mono" style={{ fontSize: '0.78rem' }}>{b.isbn}</td>
                    <td>
                      <span className={`badge ${b.availableStock > 0 ? 'badge-ok' : 'badge-empty'}`}>
                        {b.availableStock} / {b.totalStock} tersedia
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '6px' }}>
                        <button className="btn btn-sm" onClick={() => openEditBook(b)} title="Edit">
                          <Edit3 size={13} />
                        </button>
                        <button className="btn btn-sm btn-danger" onClick={() => removeBook(b.id)} title="Hapus">
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* TAB: LOANS */}
        {activeTab === 'loans' && (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Peminjam (Entitas Member)</th>
                  <th>Buku (Entitas Book)</th>
                  <th>Tgl Pinjam / Jatuh Tempo</th>
                  <th>Status</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filteredLoans.map((l) => (
                  <tr key={l.id}>
                    <td className="mono">{l.id}</td>
                    <td>
                      <div style={{ fontWeight: 700 }}>{l.memberName}</div>
                      <div className="mono" style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                        NIM: {l.memberNim}
                      </div>
                    </td>
                    <td>{l.bookTitle}</td>
                    <td className="mono" style={{ fontSize: '0.78rem' }}>
                      {l.borrowDate} → {l.dueDate}
                      {l.returnDate && <div style={{ color: '#6ee7b7' }}>Kembali: {l.returnDate}</div>}
                    </td>
                    <td>
                      <span className={`badge ${l.status === 'Dikembalikan' ? 'badge-ok' : 'badge-warn'}`}>
                        {l.status}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '6px' }}>
                        {l.status === 'Dipinjam' && (
                          <button
                            className="btn btn-sm btn-success"
                            onClick={() => handleReturnLoan(l.id)}
                          >
                            Kembalikan
                          </button>
                        )}
                        <button className="btn btn-sm btn-danger" onClick={() => removeLoan(l.id)}>
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* TAB: MEMBERS */}
        {activeTab === 'members' && (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Nama & NIM</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Bergabung</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filteredMembers.map((m) => (
                  <tr key={m.id}>
                    <td className="mono">{m.id}</td>
                    <td>
                      <div style={{ fontWeight: 700 }}>{m.name}</div>
                      <div className="mono" style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                        {m.nim}
                      </div>
                    </td>
                    <td style={{ fontSize: '0.82rem' }}>{m.email}</td>
                    <td><span className="badge badge-info">{m.role}</span></td>
                    <td className="mono" style={{ fontSize: '0.78rem' }}>{m.joinedAt}</td>
                    <td>
                      <div style={{ display: 'flex', gap: '6px' }}>
                        <button className="btn btn-sm" onClick={() => openEditMember(m)}>
                          <Edit3 size={13} />
                        </button>
                        <button className="btn btn-sm btn-danger" onClick={() => removeMember(m.id)}>
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* MODAL BUKU */}
      {bookModal && (
        <div className="modal-backdrop" onClick={() => setBookModal(null)}>
          <div className="card modal-box" onClick={(e) => e.stopPropagation()}>
            <h2 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '14px' }}>
              {bookModal.mode === 'create' ? 'Tambah Koleksi Buku' : 'Edit Data Buku'}
            </h2>
            <form onSubmit={submitBook}>
              <div className="form-group">
                <label className="form-label">Judul Buku</label>
                <input
                  className="input"
                  value={bookForm.title}
                  onChange={(e) => setBookForm({ ...bookForm, title: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Penulis</label>
                <input
                  className="input"
                  value={bookForm.author}
                  onChange={(e) => setBookForm({ ...bookForm, author: e.target.value })}
                  required
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div className="form-group">
                  <label className="form-label">Kategori</label>
                  <input
                    className="input"
                    value={bookForm.category}
                    onChange={(e) => setBookForm({ ...bookForm, category: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Total Stok</label>
                  <input
                    className="input"
                    type="number"
                    min="1"
                    value={bookForm.totalStock}
                    onChange={(e) => setBookForm({ ...bookForm, totalStock: e.target.value })}
                  />
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
                <button type="button" className="btn" onClick={() => setBookModal(null)}>Batal</button>
                <button type="submit" className="btn btn-primary">Simpan</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL ANGGOTA */}
      {memberModal && (
        <div className="modal-backdrop" onClick={() => setMemberModal(null)}>
          <div className="card modal-box" onClick={(e) => e.stopPropagation()}>
            <h2 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '14px' }}>
              {memberModal.mode === 'create' ? 'Tambah Anggota Perpustakaan' : 'Edit Data Anggota'}
            </h2>
            <form onSubmit={submitMember}>
              <div className="form-group">
                <label className="form-label">Nama Lengkap</label>
                <input
                  className="input"
                  value={memberForm.name}
                  onChange={(e) => setMemberForm({ ...memberForm, name: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">NIM</label>
                <input
                  className="input"
                  value={memberForm.nim}
                  onChange={(e) => setMemberForm({ ...memberForm, nim: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Email</label>
                <input
                  className="input"
                  type="email"
                  value={memberForm.email}
                  onChange={(e) => setMemberForm({ ...memberForm, email: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Role</label>
                <select
                  className="input"
                  value={memberForm.role}
                  onChange={(e) => setMemberForm({ ...memberForm, role: e.target.value })}
                >
                  <option value="Member">Member</option>
                  <option value="Admin">Admin</option>
                </select>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
                <button type="button" className="btn" onClick={() => setMemberModal(null)}>Batal</button>
                <button type="submit" className="btn btn-primary">Simpan</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL PEMINJAMAN (FITUR LINTAS 3 ENTITAS) */}
      {loanModal && (
        <div className="modal-backdrop" onClick={() => setLoanModal(false)}>
          <div className="card modal-box" onClick={(e) => e.stopPropagation()}>
            <h2 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '6px' }}>
              Catat Peminjaman Buku
            </h2>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '14px' }}>
              Menggabungkan entitas Members, Books, dan Loans secara otomatis.
            </p>
            <form onSubmit={submitLoan}>
              <div className="form-group">
                <label className="form-label">Pilih Anggota</label>
                <select
                  className="input"
                  value={loanForm.memberId}
                  onChange={(e) => setLoanForm({ ...loanForm, memberId: e.target.value })}
                  required
                >
                  {members.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} ({m.nim})
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Pilih Buku</label>
                <select
                  className="input"
                  value={loanForm.bookId}
                  onChange={(e) => setLoanForm({ ...loanForm, bookId: e.target.value })}
                  required
                >
                  {books.map((b) => (
                    <option key={b.id} value={b.id} disabled={b.availableStock <= 0}>
                      {b.title} (Sisa: {b.availableStock})
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Tanggal Jatuh Tempo</label>
                <input
                  className="input"
                  type="date"
                  value={loanForm.dueDate}
                  onChange={(e) => setLoanForm({ ...loanForm, dueDate: e.target.value })}
                  required
                />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
                <button type="button" className="btn" onClick={() => setLoanModal(false)}>Batal</button>
                <button type="submit" className="btn btn-primary">Proses Peminjaman</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
