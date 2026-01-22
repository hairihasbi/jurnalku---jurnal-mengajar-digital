
import React, { useRef, useMemo, useState } from 'react';
import { Settings as SettingsIcon, Upload, Download, Trash2, HelpCircle, Users, LayoutGrid, CheckCircle2, AlertCircle, XCircle, FileCheck, ListFilter, User, Search } from 'lucide-react';
import { Student } from '../types';

interface Props {
  students: Student[];
  setStudents: (students: Student[]) => void;
  onReset: () => void;
}

interface ValidationStatus {
  type: 'idle' | 'validating' | 'success' | 'error';
  message: string;
  details: string[];
  tempData: Student[];
}

const SettingsView: React.FC<Props> = ({ students, setStudents, onReset }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [validation, setValidation] = useState<ValidationStatus>({
    type: 'idle',
    message: '',
    details: [],
    tempData: []
  });

  // Menghitung statistik kelas
  const classStats = useMemo(() => {
    const stats: Record<string, number> = {};
    students.forEach(s => {
      stats[s.kelas] = (stats[s.kelas] || 0) + 1;
    });
    return Object.entries(stats).sort(([a], [b]) => a.localeCompare(b));
  }, [students]);

  // Mengelompokkan siswa berdasarkan kelas untuk tampilan detail dengan filter pencarian
  const filteredStudentsByClass = useMemo(() => {
    const grouped: Record<string, Student[]> = {};
    const query = searchQuery.toLowerCase().trim();
    
    students.forEach(s => {
      const isMatch = s.nama.toLowerCase().includes(query) || s.nisn.toLowerCase().includes(query);
      if (isMatch) {
        if (!grouped[s.kelas]) grouped[s.kelas] = [];
        grouped[s.kelas].push(s);
      }
    });
    return Object.entries(grouped).sort(([a], [b]) => a.localeCompare(b));
  }, [students, searchQuery]);

  const totalClasses = classStats.length;

  const validateCSV = (text: string) => {
    const lines = text.split('\n').map(l => l.trim()).filter(l => l !== '');
    if (lines.length < 2) {
      setValidation({
        type: 'error',
        message: 'File kosong atau hanya berisi header.',
        details: ['Pastikan file CSV memiliki minimal satu baris data siswa.'],
        tempData: []
      });
      return;
    }

    const header = lines[0].toLowerCase();
    if (!header.includes("nama") || !header.includes("kelas") || !header.includes("nisn")) {
      setValidation({
        type: 'error',
        message: 'Format Header Tidak Sesuai',
        details: [`Format ditemukan: "${lines[0]}". Harus mengandung: "Nama,Kelas,NISN"`],
        tempData: []
      });
      return;
    }

    const newStudents: Student[] = [];
    const errors: string[] = [];

    for (let i = 1; i < lines.length; i++) {
      const columns = lines[i].split(',').map(c => c.trim());
      const rowNum = i + 1;

      if (columns.length < 3) {
        errors.push(`Baris ${rowNum}: Kolom tidak lengkap (Harus 3 kolom).`);
        continue;
      }

      const [nama, kelas, nisn] = columns;

      if (!nama) errors.push(`Baris ${rowNum}: Nama tidak boleh kosong.`);
      if (!kelas) errors.push(`Baris ${rowNum}: Kelas tidak boleh kosong.`);
      if (!nisn) errors.push(`Baris ${rowNum}: NISN tidak boleh kosong.`);

      if (nama && kelas && nisn) {
        newStudents.push({
          id: `s-${Date.now()}-${i}`,
          nama,
          kelas,
          nisn
        });
      }
    }

    if (errors.length > 0) {
      setValidation({
        type: 'error',
        message: `Ditemukan ${errors.length} Kesalahan Data`,
        details: errors.slice(0, 5).concat(errors.length > 5 ? [`...dan ${errors.length - 5} kesalahan lainnya.`] : []),
        tempData: []
      });
    } else {
      // Hitung ringkasan untuk pesan sukses
      const classesFound = Array.from(new Set(newStudents.map(s => s.kelas))).sort();
      const previewText = newStudents.slice(0, 3).map(s => s.nama).join(', ');

      setValidation({
        type: 'success',
        message: 'Validasi Berhasil & Siap Diimpor',
        details: [
          `Total ${newStudents.length} siswa telah diverifikasi dan disimpan sementara.`,
          `Terdeteksi ${classesFound.length} Unit Kelas: ${classesFound.join(', ')}.`,
          `Contoh data: ${previewText}${newStudents.length > 3 ? '...' : ''}`,
          `Klik tombol di bawah untuk mengganti database saat ini dengan data baru.`
        ],
        tempData: newStudents
      });
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setValidation({ type: 'validating', message: 'Memproses file...', details: [], tempData: [] });

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      validateCSV(text);
    };
    reader.readAsText(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const confirmImport = () => {
    if (validation.tempData.length > 0) {
      setStudents(validation.tempData);
      setValidation({
        type: 'idle',
        message: '',
        details: [],
        tempData: []
      });
      alert('Data master berhasil diperbarui!');
    }
  };

  const downloadTemplate = () => {
    const csvContent = "data:text/csv;charset=utf-8,Nama,Kelas,NISN\nBudi Santoso,7A,123456789\nAni Wijaya,7A,987654321";
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "template_master_jurnalku.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="animate-fade-in space-y-6 pb-12">
      <div className="bg-white rounded-2xl shadow-sm p-6 md:p-8">
        <div className="flex items-center gap-3 mb-8">
          <div className="p-3 bg-blue-100 text-blue-600 rounded-xl">
            <SettingsIcon className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-slate-800">Manajemen Data Master</h3>
            <p className="text-slate-500 text-sm">Kelola database siswa dan sistem aplikasi JurnalKu.</p>
          </div>
        </div>

        {/* Dashboard Statistik */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          <div className="bg-gradient-to-br from-blue-600 to-blue-700 p-6 rounded-2xl shadow-lg shadow-blue-200 text-white flex flex-col justify-between">
            <div className="flex justify-between items-start">
              <span className="text-blue-100 text-sm font-semibold uppercase tracking-wider">Total Siswa</span>
              <Users className="w-6 h-6 text-blue-200 opacity-50" />
            </div>
            <div className="mt-4">
              <h2 className="text-4xl font-black">{students.length}</h2>
              <p className="text-blue-100 text-sm mt-1">Siswa Terdaftar</p>
            </div>
          </div>

          <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm flex flex-col justify-between">
            <div className="flex justify-between items-start">
              <span className="text-slate-400 text-sm font-semibold uppercase tracking-wider">Total Kelas</span>
              <LayoutGrid className="w-6 h-6 text-blue-600 opacity-40" />
            </div>
            <div className="mt-4">
              <h2 className="text-4xl font-black text-slate-800">{totalClasses}</h2>
              <p className="text-slate-500 text-sm mt-1">Unit Kelas Aktif</p>
            </div>
          </div>

          <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm">
            <div className="flex justify-between items-start mb-4">
              <span className="text-slate-400 text-sm font-semibold uppercase tracking-wider">Ringkasan</span>
              <CheckCircle2 className="w-5 h-5 text-green-500 opacity-60" />
            </div>
            <div className="space-y-2 max-h-[80px] overflow-y-auto pr-2 custom-scrollbar text-xs">
              {classStats.length > 0 ? classStats.map(([namaKelas, jumlah]) => (
                <div key={namaKelas} className="flex justify-between text-slate-600 border-b border-slate-50 pb-1">
                  <span className="font-semibold">Kelas {namaKelas}</span>
                  <span className="text-blue-600 font-bold">{jumlah} Siswa</span>
                </div>
              )) : (
                <p className="text-slate-400 italic">Belum ada data</p>
              )}
            </div>
          </div>
        </div>

        {/* Validation Feedback Section */}
        {validation.type !== 'idle' && (
          <div className={`mb-8 p-6 rounded-2xl border-2 animate-in slide-in-from-top-4 duration-300 ${
            validation.type === 'error' ? 'bg-red-50 border-red-100' : 
            validation.type === 'success' ? 'bg-green-50 border-green-100 shadow-xl shadow-green-900/5' : 'bg-slate-50 border-slate-100'
          }`}>
            <div className="flex items-start gap-4">
              <div className={`p-3 rounded-xl ${
                validation.type === 'error' ? 'bg-red-100 text-red-600' : 
                validation.type === 'success' ? 'bg-green-100 text-green-600' : 'bg-slate-200 text-slate-600'
              }`}>
                {validation.type === 'error' && <XCircle className="w-6 h-6" />}
                {validation.type === 'success' && <FileCheck className="w-6 h-6" />}
                {validation.type === 'validating' && <AlertCircle className="w-6 h-6 animate-pulse" />}
              </div>
              <div className="flex-1">
                <h4 className={`text-lg font-black uppercase tracking-tight mb-3 ${
                  validation.type === 'error' ? 'text-red-800' : 
                  validation.type === 'success' ? 'text-green-800' : 'text-slate-800'
                }`}>{validation.message}</h4>
                
                <ul className="space-y-2 mb-6">
                  {validation.details.map((detail, idx) => (
                    <li key={idx} className="text-sm font-bold opacity-80 flex items-start gap-3">
                      <div className={`mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0 ${
                        validation.type === 'error' ? 'bg-red-400' : 'bg-green-400'
                      }`} />
                      {detail}
                    </li>
                  ))}
                </ul>
                
                {validation.type === 'success' && (
                  <div className="flex flex-col sm:flex-row items-center gap-4">
                    <button 
                      onClick={confirmImport}
                      className="w-full sm:w-auto bg-green-600 text-white px-8 py-3 rounded-xl font-black text-xs uppercase tracking-widest hover:bg-green-700 transition-all shadow-lg shadow-green-200 flex items-center justify-center gap-2 active:scale-95"
                    >
                      <CheckCircle2 className="w-4 h-4" /> Konfirmasi Impor Data
                    </button>
                    <button 
                      onClick={() => setValidation({ type: 'idle', message: '', details: [], tempData: [] })}
                      className="text-slate-500 text-xs font-black uppercase tracking-widest hover:text-red-600 transition-colors"
                    >
                      Batalkan
                    </button>
                  </div>
                )}
                
                {validation.type === 'error' && (
                  <button 
                    onClick={() => setValidation({ type: 'idle', message: '', details: [], tempData: [] })}
                    className="bg-red-600 text-white px-6 py-2 rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-red-700 transition-all"
                  >
                    Coba Lagi
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        <div className="grid md:grid-cols-2 gap-6">
          <div className="p-6 border-2 border-dashed border-slate-200 rounded-2xl hover:border-blue-300 transition-colors bg-slate-50/50">
            <h4 className="font-bold text-slate-700 mb-4 flex items-center gap-2">
              <Upload className="w-5 h-5 text-blue-600" /> Impor Data Baru
            </h4>
            <p className="text-sm text-slate-500 mb-6 leading-relaxed font-medium">
              Gunakan file CSV untuk memasukkan data Nama, Kelas, dan NISN secara massal. Sistem akan memvalidasi rincian data sebelum diarsipkan.
            </p>
            <input 
              type="file" 
              accept=".csv"
              ref={fileInputRef}
              onChange={handleFileUpload}
              className="hidden" 
            />
            <div className="flex flex-col gap-3">
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="w-full bg-blue-600 text-white font-black py-4 rounded-xl hover:bg-blue-700 transition-all flex items-center justify-center gap-2 shadow-md shadow-blue-100 active:scale-95 uppercase tracking-widest text-xs"
              >
                <Upload className="w-4 h-4" /> Pilih & Unggah CSV
              </button>
              <button 
                onClick={downloadTemplate}
                className="w-full bg-white border border-slate-200 text-slate-600 font-bold py-3 rounded-xl hover:bg-slate-50 transition-colors flex items-center justify-center gap-2 text-xs uppercase tracking-widest"
              >
                <Download className="w-4 h-4" /> Download Format Template
              </button>
            </div>
          </div>

          <div className="p-6 border-2 border-slate-100 rounded-2xl bg-white shadow-sm flex flex-col justify-between">
            <div>
              <h4 className="font-bold text-red-600 mb-4 flex items-center gap-2">
                <Trash2 className="w-5 h-5" /> Area Pembersihan
              </h4>
              <p className="text-sm text-slate-500 mb-6 leading-relaxed font-medium">
                Menghapus semua data (Siswa, Jurnal, Nilai, Absensi) secara permanen dari penyimpanan browser ini.
              </p>
            </div>
            <button 
              onClick={onReset}
              className="w-full bg-white border-2 border-red-100 text-red-600 font-black py-4 rounded-xl hover:bg-red-50 transition-colors active:scale-95 uppercase tracking-widest text-xs"
            >
              Reset Database Aplikasi
            </button>
          </div>
        </div>
      </div>

      {/* DETAIL SISWA PER KELAS */}
      <div className="bg-white rounded-2xl shadow-sm overflow-hidden border border-slate-100">
        <div className="p-6 border-b border-slate-50 bg-slate-50/50 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-600 text-white rounded-lg">
              <ListFilter className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-slate-800">Daftar Siswa Terdaftar</h3>
          </div>
          
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text"
              placeholder="Cari nama atau NISN..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-10 py-2.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-sm font-bold transition-all"
            />
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <XCircle className="w-4 h-4" />
              </button>
            )}
          </div>

          <span className="hidden md:inline-block text-xs font-black text-blue-600 bg-blue-50 px-3 py-1 rounded-full border border-blue-100 uppercase tracking-tighter">
            {students.length} Siswa
          </span>
        </div>

        <div className="p-6">
          {filteredStudentsByClass.length > 0 ? (
            <div className="space-y-10">
              {filteredStudentsByClass.map(([className, studentsInClass]) => (
                <div key={className} className="space-y-4">
                  <div className="flex items-center gap-2 border-l-4 border-blue-600 pl-4 py-1">
                    <h4 className="text-lg font-black text-slate-800 uppercase tracking-tight">Kelas {className}</h4>
                    <span className="text-xs text-slate-400 font-bold">({studentsInClass.length} Siswa)</span>
                  </div>
                  
                  <div className="overflow-x-auto rounded-xl border border-slate-100">
                    <table className="w-full text-left text-sm border-collapse">
                      <thead>
                        <tr className="bg-slate-50 text-slate-500 font-black uppercase text-[10px] tracking-widest border-b">
                          <th className="px-6 py-4 w-12 text-center">No</th>
                          <th className="px-6 py-4">Nama Lengkap</th>
                          <th className="px-6 py-4">NISN</th>
                          <th className="px-6 py-4 text-right">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-50">
                        {studentsInClass.map((student, index) => (
                          <tr key={student.id} className="hover:bg-blue-50/30 transition-colors group">
                            <td className="px-6 py-4 text-center text-slate-400 font-mono text-xs">{index + 1}</td>
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 group-hover:bg-blue-100 group-hover:text-blue-600 transition-colors shadow-sm">
                                  <User className="w-4 h-4" />
                                </div>
                                <span className="font-bold text-slate-700">{student.nama}</span>
                              </div>
                            </td>
                            <td className="px-6 py-4 font-mono text-slate-500 text-xs font-bold">{student.nisn}</td>
                            <td className="px-6 py-4 text-right">
                              <span className="text-[10px] font-black text-green-500 bg-green-50 px-2 py-1 rounded-md border border-green-100 uppercase tracking-tighter">Terdata</span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-20 text-slate-400 border-2 border-dashed border-slate-100 rounded-[2.5rem] bg-slate-50/30">
              {searchQuery ? (
                <>
                  <div className="p-6 bg-white rounded-full mb-4 shadow-sm">
                    <Search className="w-12 h-12 opacity-10" />
                  </div>
                  <p className="font-black uppercase tracking-widest text-slate-300">Siswa tidak ditemukan</p>
                  <p className="text-xs font-bold opacity-60 mt-1 uppercase tracking-tighter">Kata kunci "{searchQuery}" tidak cocok</p>
                </>
              ) : (
                <>
                  <div className="p-6 bg-white rounded-full mb-4 shadow-sm">
                    <Users className="w-12 h-12 opacity-10" />
                  </div>
                  <p className="font-black uppercase tracking-widest text-slate-300">Database Kosong</p>
                  <p className="text-xs font-bold opacity-60 mt-1 uppercase tracking-tighter">Silakan unggah file CSV data siswa</p>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* PANDUAN */}
      <div className="bg-blue-600 text-white p-8 rounded-[2rem] shadow-2xl flex flex-col md:flex-row items-center gap-6 relative overflow-hidden group">
        <div className="absolute right-0 top-0 p-8 opacity-10 group-hover:scale-110 transition-transform duration-500 pointer-events-none">
          <HelpCircle className="w-40 h-40" />
        </div>
        <div className="p-4 bg-white/10 backdrop-blur-md rounded-2xl border border-white/20">
          <HelpCircle className="w-8 h-8 text-white" />
        </div>
        <div>
          <h4 className="font-black text-xl uppercase tracking-tighter mb-2">Panduan Konfigurasi Data</h4>
          <p className="text-sm text-blue-100 leading-relaxed font-medium">
            Database JurnalKu bekerja berdasarkan sistem Kelas. Pastikan format CSV Anda tepat (Nama, Kelas, NISN) agar fitur filter otomatis di menu Jurnal, Nilai, dan Absensi dapat berfungsi maksimal. Selalu lakukan backup data secara berkala di menu <span className="font-black bg-white/20 px-2 py-0.5 rounded">Backup</span> untuk keamanan.
          </p>
        </div>
      </div>
    </div>
  );
};

export default SettingsView;
