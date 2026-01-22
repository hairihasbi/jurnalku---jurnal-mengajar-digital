
import React, { useState, useMemo, useRef, useEffect } from 'react';
import { 
  GraduationCap, 
  CheckCircle, 
  Target, 
  BookOpen, 
  Sparkles, 
  ChevronDown, 
  Search,
  History,
  Info
} from 'lucide-react';
import { Student, GradeEntry, JournalEntry } from '../types';

interface Props {
  students: Student[];
  classes: string[];
  journals: JournalEntry[];
  onSave: (grade: GradeEntry) => void;
}

// Komponen Helper untuk Dropdown yang Elegan
const SmartSuggestInput: React.FC<{
  label: string;
  icon: React.ReactNode;
  value: string;
  onChange: (val: string) => void;
  suggestions: string[];
  placeholder: string;
  badgeText: string;
}> = ({ label, icon, value, onChange, suggestions, placeholder, badgeText }) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const filtered = useMemo(() => {
    return suggestions.filter(s => s.toLowerCase().includes(value.toLowerCase()));
  }, [suggestions, value]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="space-y-3" ref={containerRef}>
      <div className="flex justify-between items-center ml-1">
        <label className="text-xs font-black text-slate-400 uppercase tracking-[0.2em]">{label}</label>
        {suggestions.length > 0 && (
          <span className="flex items-center gap-1 text-[9px] font-black text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-100 uppercase tracking-tighter">
            <Sparkles className="w-3 h-3" /> {badgeText}
          </span>
        )}
      </div>
      <div className="relative group">
        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors">
          {icon}
        </div>
        <input 
          type="text"
          value={value}
          onChange={(e) => {
            onChange(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          placeholder={placeholder}
          className="w-full pl-12 pr-4 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-medium text-slate-700 placeholder:text-slate-300"
          required
        />
        
        {/* Custom Dropdown List */}
        {isOpen && (value.length > 0 || suggestions.length > 0) && (
          <div className="absolute z-50 mt-2 w-full bg-white border border-slate-100 rounded-2xl shadow-2xl shadow-blue-900/10 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="max-h-60 overflow-y-auto custom-scrollbar">
              {filtered.length > 0 ? (
                filtered.map((item, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      onChange(item);
                      setIsOpen(false);
                    }}
                    className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-blue-50 transition-colors group"
                  >
                    <div className="p-1.5 bg-slate-100 rounded-lg group-hover:bg-blue-100 text-slate-400 group-hover:text-blue-600 transition-colors">
                      <History className="w-4 h-4" />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-sm font-bold text-slate-700 group-hover:text-blue-700">{item}</span>
                      <span className="text-[9px] text-slate-400 uppercase font-bold tracking-widest">Pernah digunakan di Jurnal</span>
                    </div>
                  </button>
                ))
              ) : (
                <div className="p-6 text-center">
                  <div className="inline-flex p-3 bg-slate-50 rounded-full mb-2">
                    <Info className="w-5 h-5 text-slate-300" />
                  </div>
                  <p className="text-xs font-bold text-slate-400 italic">"{value}" belum ada di riwayat jurnal.</p>
                  <p className="text-[10px] text-slate-300 mt-1 uppercase">Lanjutkan mengetik untuk membuat baru</p>
                </div>
              )}
            </div>
            {filtered.length > 0 && (
              <div className="p-3 bg-slate-50 border-t border-slate-100 text-[9px] font-black text-slate-400 text-center uppercase tracking-widest">
                Menampilkan {filtered.length} Saran dari Riwayat Jurnal
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

const GradeView: React.FC<Props> = ({ students, classes, journals, onSave }) => {
  const [formData, setFormData] = useState({
    kelas: '',
    studentId: '',
    jenisUjian: 'Formatif Harian' as GradeEntry['jenisUjian'],
    tujuanPembelajaran: '',
    materi: '',
    nilai: ''
  });

  const [submitted, setSubmitted] = useState(false);

  const filteredStudents = useMemo(() => {
    return students.filter(s => s.kelas === formData.kelas);
  }, [students, formData.kelas]);

  const suggestedData = useMemo(() => {
    const classJournals = journals.filter(j => j.kelas === formData.kelas);
    return {
      materiList: Array.from(new Set(classJournals.map(j => j.materi))).filter(Boolean),
      tpList: Array.from(new Set(classJournals.map(j => j.cpTp))).filter(Boolean)
    };
  }, [journals, formData.kelas]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const selectedStudent = students.find(s => s.id === formData.studentId);
    if (!selectedStudent) {
      alert('Silakan pilih siswa.');
      return;
    }

    const newGrade: GradeEntry = {
      id: Date.now().toString(),
      namaSiswa: selectedStudent.nama,
      kelas: selectedStudent.kelas,
      studentId: formData.studentId,
      jenisUjian: formData.jenisUjian,
      tujuanPembelajaran: formData.tujuanPembelajaran,
      materi: formData.materi,
      nilai: Number(formData.nilai)
    };

    onSave(newGrade);
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 3000);
    setFormData({ ...formData, studentId: '', nilai: '' });
  };

  return (
    <div className="animate-fade-in pb-12">
      <div className="bg-white rounded-[2.5rem] shadow-2xl shadow-blue-900/5 p-6 md:p-12 border border-slate-100 overflow-hidden relative">
        {/* Dekorasi Latar Belakang */}
        <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none">
          <GraduationCap className="w-64 h-64 rotate-12" />
        </div>

        <div className="relative z-10">
          <div className="flex items-center gap-5 mb-10">
            <div className="p-5 bg-gradient-to-br from-blue-600 to-indigo-700 text-white rounded-3xl shadow-xl shadow-blue-200">
              <GraduationCap className="w-8 h-8" />
            </div>
            <div>
              <h3 className="text-3xl font-black text-slate-900 tracking-tighter uppercase">Input Nilai Siswa</h3>
              <p className="text-slate-500 font-medium tracking-tight">Manajemen arsip penilaian akademik terintegrasi.</p>
            </div>
          </div>

          {submitted && (
            <div className="mb-10 p-5 bg-green-50 border-2 border-green-100 text-green-700 rounded-3xl flex items-center gap-4 animate-in slide-in-from-top-4">
              <div className="bg-green-500 p-2 rounded-xl text-white">
                <CheckCircle className="w-5 h-5" />
              </div>
              <div className="flex flex-col">
                <span className="font-black text-sm uppercase tracking-wider">Berhasil Disimpan!</span>
                <span className="text-xs opacity-80">Data nilai telah berhasil disinkronkan ke database laporan.</span>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-10">
            <div className="grid md:grid-cols-2 gap-8">
              <div className="space-y-3">
                <label className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Pilih Unit Kelas</label>
                <div className="relative group">
                  <select 
                    value={formData.kelas}
                    onChange={(e) => setFormData({ ...formData, kelas: e.target.value, studentId: '', materi: '', tujuanPembelajaran: '' })}
                    className="w-full p-4 bg-slate-50 border-2 border-slate-100 rounded-2xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none appearance-none transition-all font-black text-slate-800"
                    required
                  >
                    <option value="">-- Pilih Kelas --</option>
                    {classes.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                  <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 pointer-events-none group-focus-within:text-blue-600 transition-colors" />
                </div>
              </div>

              <div className="space-y-3">
                <label className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Nama Siswa Terdaftar</label>
                <div className="relative group">
                  <select 
                    value={formData.studentId}
                    onChange={(e) => setFormData({ ...formData, studentId: e.target.value })}
                    className="w-full p-4 bg-slate-50 border-2 border-slate-100 rounded-2xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none appearance-none transition-all disabled:opacity-40 font-black text-slate-800"
                    required
                    disabled={!formData.kelas}
                  >
                    <option value="">-- Pilih Nama --</option>
                    {filteredStudents.map(s => <option key={s.id} value={s.id}>{s.nama}</option>)}
                  </select>
                  <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 pointer-events-none group-focus-within:text-blue-600 transition-colors" />
                </div>
              </div>

              <div className="space-y-3">
                <label className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Kategori Penilaian</label>
                <div className="relative">
                  <select 
                    value={formData.jenisUjian}
                    onChange={(e) => setFormData({ ...formData, jenisUjian: e.target.value as any })}
                    className="w-full p-4 bg-slate-50 border-2 border-slate-100 rounded-2xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none appearance-none transition-all font-black text-slate-800"
                  >
                    <option value="Formatif Harian">Formatif Harian</option>
                    <option value="Sumatif Bab">Sumatif Bab</option>
                    <option value="Sumatif Tengah Semester">Sumatif Tengah Semester</option>
                    <option value="Sumatif Akhir Semester">Sumatif Akhir Semester</option>
                    <option value="Nilai Kepribadian">Nilai Kepribadian</option>
                  </select>
                  <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 pointer-events-none" />
                </div>
              </div>

              <div className="space-y-3">
                <label className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Skor Nilai Akhir</label>
                <input 
                  type="number"
                  min="0"
                  max="100"
                  value={formData.nilai}
                  onChange={(e) => setFormData({ ...formData, nilai: e.target.value })}
                  placeholder="Skor 0-100"
                  className="w-full p-4 bg-slate-50 border-2 border-slate-100 rounded-2xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-black text-2xl text-blue-600 placeholder:text-slate-300"
                  required
                />
              </div>
            </div>

            <div className="grid gap-10">
              <SmartSuggestInput 
                label="Materi / Topik Utama"
                icon={<BookOpen className="w-5 h-5" />}
                value={formData.materi}
                onChange={(val) => setFormData({ ...formData, materi: val })}
                suggestions={suggestedData.materiList}
                placeholder="Pilih atau ketik materi yang diajarkan..."
                badgeText="Auto-Link Materi"
              />

              <SmartSuggestInput 
                label="Tujuan Pembelajaran (TP)"
                icon={<Target className="w-5 h-5" />}
                value={formData.tujuanPembelajaran}
                onChange={(val) => setFormData({ ...formData, tujuanPembelajaran: val })}
                suggestions={suggestedData.tpList}
                placeholder="Pilih atau ketik TP dari riwayat jurnal..."
                badgeText="Smart Suggestion TP"
              />
            </div>

            <button 
              type="submit"
              className="w-full bg-slate-900 text-white font-black py-6 rounded-[1.5rem] shadow-2xl shadow-slate-200 hover:bg-blue-600 hover:shadow-blue-200 active:scale-[0.98] transition-all uppercase tracking-[0.2em] flex items-center justify-center gap-4 text-sm"
            >
              <CheckCircle className="w-6 h-6" /> Arsipkan Nilai Sekarang
            </button>
          </form>
        </div>
      </div>

      <div className="mt-8 flex items-center justify-center gap-2 text-slate-400">
        <Sparkles className="w-4 h-4" />
        <p className="text-[10px] font-bold uppercase tracking-widest">Sistem JurnalKu Terintegrasi — Membantu Guru Berprestasi</p>
      </div>
    </div>
  );
};

export default GradeView;
