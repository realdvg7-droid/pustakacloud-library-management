import React from 'react'
import { ArrowLeft, Award, BookOpen, CheckCircle2, GraduationCap, Users } from 'lucide-react'
import { COURSE_INFO, TEAM_MEMBERS } from '../data/libraryDefaults'

export default function ProfilePage({ onNavigate }) {
  return (
    <div>
      <div className="page-header">
        <div>
          <div className="eyebrow">
            <Users size={14} /> Halaman Khusus Tugas-12 PaaS
          </div>
          <h1 className="page-title">Profil Anggota Kelompok {COURSE_INFO.group}</h1>
          <p className="page-desc">
            Daftar lengkap mahasiswa yang berkontribusi dalam perancangan Library Management System
            ({COURSE_INFO.project}), implementasi arsitektur cloud, hingga deployment di Vercel.
          </p>
        </div>
        <button className="btn" onClick={() => onNavigate('/')}>
          <ArrowLeft size={16} /> Kembali ke Dashboard
        </button>
      </div>

      <div className="course-banner">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: 12,
                background: 'linear-gradient(135deg, #4f46e5 0%, #e11d48 100%)',
                display: 'grid',
                placeItems: 'center',
                color: '#fff',
              }}
            >
              <GraduationCap size={22} />
            </div>
            <div>
              <div style={{ fontWeight: 800, fontSize: '1.08rem' }}>
                {COURSE_INFO.code} — {COURSE_INFO.course}
              </div>
              <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                {COURSE_INFO.faculty} · {COURSE_INFO.university} ({COURSE_INFO.year})
              </div>
            </div>
          </div>
          <span className="badge badge-ok">
            <CheckCircle2 size={13} /> Deployed on Vercel PaaS
          </span>
        </div>

        <div className="course-meta-grid">
          <div className="meta-box">
            <div className="meta-label">Kelompok</div>
            <div className="meta-val">{COURSE_INFO.group}</div>
          </div>
          <div className="meta-box">
            <div className="meta-label">Kelas</div>
            <div className="meta-val">{COURSE_INFO.className}</div>
          </div>
          <div className="meta-box">
            <div className="meta-label">Program Studi</div>
            <div className="meta-val">{COURSE_INFO.program}</div>
          </div>
          <div className="meta-box">
            <div className="meta-label">Dosen Pengampu</div>
            <div className="meta-val">{COURSE_INFO.lecturer}</div>
          </div>
        </div>
      </div>

      <div className="team-grid">
        {TEAM_MEMBERS.map((member, index) => (
          <div className="card member-card" key={member.nim}>
            <div className="member-head">
              <div className="avatar" style={{ background: member.gradient }}>
                {member.initials}
              </div>
              <div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-dim)', fontWeight: 600 }}>
                  ANGGOTA #{index + 1}
                </div>
                <div className="member-name">{member.name}</div>
                <div className="member-nim mono">NIM: {member.nim}</div>
              </div>
            </div>

            <span className="member-role">
              <Award size={12} style={{ marginRight: 5, verticalAlign: '-1px' }} />
              {member.role}
            </span>

            <div>
              <div
                style={{
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  color: '#cbd5e1',
                  marginBottom: '4px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '5px',
                }}
              >
                <BookOpen size={13} color="#a5b4fc" /> Kontribusi Proyek (Tugas 9–12)
              </div>
              <p className="member-contrib">{member.contribution}</p>
            </div>

            <div className="tag-row">
              {member.focus.map((f) => (
                <span className="tag" key={f}>
                  {f}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
