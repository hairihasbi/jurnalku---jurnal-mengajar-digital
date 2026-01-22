
import React, { useState, useMemo, useRef } from 'react';
import { 
  FileText, 
  Download, 
  Search, 
  User, 
  ChevronDown, 
  Sparkles, 
  TrendingUp, 
  TrendingDown, 
  Minus,
  Award,
  BookCheck,
  Zap,
  Star,
  ShieldCheck,
  Hash,
  Calendar,
  Building2,
  Loader2
} from 'lucide-react';
import { Student, JournalEntry, GradeEntry, AttendanceRecord } from '../types';
// @ts-ignore
import html2pdf from 'html2pdf.js';

interface Props {
  students: Student[];
  journals: JournalEntry[];
  grades: GradeEntry[];
  attendance: AttendanceRecord[];
  classes: string[];
}

// Komponen Grafik Tren Sederhana (SVG Sparkline)
const ProgressChart: React.FC<{ data: number[] }> = ({ data }) => {
  if (data.length < 2) return <div className="h-12 flex items-center justify-center text-[10px] text-slate-300 font-bold uppercase">Data belum cukup untuk grafik</div>;

  const min = Math.min(...data, 0);
  const max = Math.max(...data, 100);
  const padding = 10;
  const width = 200;
  const height = 60;
  
  const points = data.map((val, i) => ({
    x: (i / (data.length - 1)) * width,
    y: height - ((val - min) / (max - min)) * (height - padding * 2) - padding
  }));

  const pathD = `M ${points.map(p => `${p.x},${p.y}`).join(' L ')}`;

  return (
    <div className="relative w-full h-20 bg-blue-50/50 rounded-xl flex items-center justify-center p-2 border border-blue-100">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full drop-shadow-md">
        <path
          d={pathD}
          fill="none"
          stroke="#2563eb"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="animate-[dash_2s_ease-in-out]"
        />
        {points.map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r="3" fill="#1d4ed8" />
        ))}
      </svg>
    </div>
  );
};

const ReportView: React.FC<Props> = ({ students, journals, grades, attendance, classes }) => {
  const [reportType, setReportType] = useState<'Leger Kelas' | 'Jurnal Mengajar' | 'Rekap Absensi' | 'Hasil Belajar (Individu)'>('Leger Kelas');
  const [selectedKelas, setSelectedKelas] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const reportContentRef = useRef<HTMLDivElement>(null);
  
  const [metaData, setMetaData] = useState({
    satuanPendidikan: 'SMP/SMA JurnalKu Digital',
    tahunPelajaran: '2024/2025',
    namaGuru: '',
    nip: '',
  });

  const filteredJournals = journals.filter(j => j.kelas === selectedKelas);
  const filteredAttendance = attendance.filter(a => a.kelas === selectedKelas);
  const studentsInClass = students.filter(s => s.kelas === selectedKelas);

  // Kalkulasi Total Absensi Seluruh Siswa
  const grandAttendanceTotals = useMemo(() => {
    let h = 0, i = 0, s = 0, a = 0;
    studentsInClass.forEach(student => {
      const sRecords = filteredAttendance.flatMap(att => att.records).filter(r => r.studentId === student.id);
      h += sRecords.filter(r => r.status === 'Hadir').length;
      i += sRecords.filter(r => r.status === 'Ijin').length;
      s += sRecords.filter(r => r.status === 'Sakit').length;
      a += sRecords.filter(r => r.status === 'Alfa').length;
    });
    return { h, i, s, a, total: h + i + s + a };
  }, [studentsInClass, filteredAttendance]);

  const legerData = useMemo(() => {
    if (!selectedKelas) return [];
    
    return studentsInClass.map(student => {
      const studentGrades = grades.filter(g => g.studentId === student.id).sort((a, b) => Number(a.id) - Number(b.id));
      
      const getAvgByType = (type: GradeEntry['jenisUjian']) => {
        const typeGrades = studentGrades.filter(g => g.jenisUjian === type);
        if (typeGrades.length === 0) return 0;
        const sum = typeGrades.reduce((s, g) => s + g.nilai, 0);
        return Math.round(sum / typeGrades.length);
      };

      const catScores = {
        formatif: getAvgByType('Formatif Harian'),
        sumatif: getAvgByType('Sumatif Bab'),
        sts: getAvgByType('Sumatif Tengah Semester'),
        sas: getAvgByType('Sumatif Akhir Semester'),
        kepribadian: getAvgByType('Nilai Kepribadian')
      };

      const activeCats = Object.values(catScores).filter(v => v > 0);
      const average = activeCats.length > 0 ? Math.round(activeCats.reduce((a, b) => a + b, 0) / activeCats.length) : 0;
      
      const allValues = studentGrades.map(g => g.nilai);
      let trend: 'up' | 'down' | 'stable' = 'stable';
      if (allValues.length >= 2) {
        const last = allValues[allValues.length - 1];
        const prevAvg = allValues.slice(0, -1).reduce((a, b) => a + b, 0) / (allValues.length - 1);
        if (last > prevAvg + 2) trend = 'up';
        else if (last < prevAvg - 2) trend = 'down';
      }

      return {
        ...student,
        ...catScores,
        average,
        allValues,
        trend
      };
    }).sort((a, b) => a.nama.localeCompare(b.nama));
  }, [studentsInClass, grades, selectedKelas]);

  const handleDownloadPDF = async () => {
    if (!selectedKelas || !reportContentRef.current) return;
    
    setIsGenerating(true);
    
    const element = reportContentRef.current;
    const opt = {
      margin: [10, 10],
      filename: `${reportType}_${selectedKelas}_${new Date().toISOString().split('T')[0]}.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { 
        scale: 2, 
        useCORS: true, 
        letterRendering: true,
        logging: false
      },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };

    try {
      await html2pdf().set(opt).from(element).save();
    } catch (error) {
      console.error('PDF Generation error:', error);
      // Fallback ke window.print() jika library gagal
      window.print();
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownloadDOCX = () => {
    if (!reportContentRef.current || !selectedKelas) return;
    const fileName = `${reportType}_${selectedKelas}_${Date.now()}.doc`;
    const html = `
      <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
      <head><meta charset='utf-8'><style>
        table { border-collapse: collapse; width: 100%; border: 1px solid black; }
        th, td { border: 1px solid black; padding: 5px; font-family: sans-serif; font-size: 9pt; text-align: center; }
        .text-left { text-align: left; }
        .bg-gray { background-color: #f3f4f6; }
      </style></head>
      <body>${reportContentRef.current.innerHTML}</body></html>
    `;
    const blob = new Blob(['\ufeff', html], { type: 'application/msword' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    link.click();
    URL.revokeObjectURL(url);
  };

  const renderPreview = () => {
    if (!selectedKelas) return null;

    switch (reportType) {
      case 'Leger Kelas':
        return (
          <div className="overflow-x-auto">
            <table className="w-full text-[10px] border-collapse border border-slate-300">
              <thead className="bg-slate-900 text-white">
                <tr>
                  <th rowSpan={2} className="border border-slate-400 p-2 w-8 uppercase">No</th>
                  <th rowSpan={2} className="border border-slate-400 p-2 text-left uppercase min-w-[150px]">Nama Siswa</th>
                  <th colSpan={5} className="border border-slate-400 p-1 uppercase text-center bg-slate-800">Rata-Rata Per Kategori Penilaian</th>
                  <th rowSpan={2} className="border border-slate-400 p-2 text-center bg-blue-600 uppercase font-black">Nilai Akhir</th>
                </tr>
                <tr className="bg-slate-100 text-slate-700 text-[9px]">
                  <th className="border border-slate-300 p-1 uppercase">Formatif</th>
                  <th className="border border-slate-300 p-1 uppercase">Sumatif</th>
                  <th className="border border-slate-300 p-1 uppercase">STS</th>
                  <th className="border border-slate-300 p-1 uppercase">SAS</th>
                  <th className="border border-slate-300 p-1 uppercase">Karakter</th>
                </tr>
              </thead>
              <tbody>
                {legerData.length > 0 ? legerData.map((data, index) => (
                  <tr key={data.id} className="hover:bg-slate-50 transition-colors">
                    <td className="border border-slate-300 p-2 text-center font-mono">{index + 1}</td>
                    <td className="border border-slate-300 p-2 font-bold text-left uppercase text-slate-800">{data.nama}</td>
                    <td className="border border-slate-300 p-2 text-center">{data.formatif || '-'}</td>
                    <td className="border border-slate-300 p-2 text-center">{data.sumatif || '-'}</td>
                    <td className="border border-slate-300 p-2 text-center">{data.sts || '-'}</td>
                    <td className="border border-slate-300 p-2 text-center">{data.sas || '-'}</td>
                    <td className="border border-slate-300 p-2 text-center">{data.kepribadian || '-'}</td>
                    <td className="border border-slate-300 p-2 text-center font-black text-blue-700 bg-blue-50">
                      {data.average || '-'}
                    </td>
                  </tr>
                )) : (
                  <tr><td colSpan={8} className="p-8 text-center text-slate-400 italic">Data nilai belum diinput pada menu Nilai</td></tr>
                )}
              </tbody>
            </table>
          </div>
        );
      case 'Jurnal Mengajar':
        return (
          <div className="space-y-4">
            <table className="w-full text-[11px] border-collapse border border-slate-400">
              <thead className="bg-slate-100">
                <tr>
                  <th className="border border-slate-400 p-2 w-24 text-left uppercase">Tgl</th>
                  <th className="border border-slate-400 p-2 text-left uppercase">Materi/Metode</th>
                  <th className="border border-slate-400 p-2 text-left uppercase">CP / TP</th>
                  <th className="border border-slate-400 p-2 text-left uppercase">Tindak Lanjut</th>
                </tr>
              </thead>
              <tbody>
                {filteredJournals.length > 0 ? filteredJournals.map(j => (
                  <tr key={j.id}>
                    <td className="border border-slate-400 p-2 align-top font-bold">{new Date(j.date).toLocaleDateString('id-ID')}</td>
                    <td className="border border-slate-400 p-2 align-top text-left">
                      <p className="font-bold">{j.materi}</p>
                      <span className="text-[9px] italic">{j.metode}</span>
                    </td>
                    <td className="border border-slate-400 p-2 align-top text-left">{j.cpTp}</td>
                    <td className="border border-slate-400 p-2 align-top text-left">{j.tindakLanjut}</td>
                  </tr>
                )) : (
                  <tr><td colSpan={4} className="p-8 text-center text-slate-400 italic">Belum ada riwayat jurnal</td></tr>
                )}
              </tbody>
            </table>
          </div>
        );
      case 'Rekap Absensi':
        return (
          <div className="overflow-x-auto">
             <table className="w-full text-[10px] border-collapse border border-slate-300">
              <thead className="bg-slate-900 text-white">
                <tr>
                  <th className="border border-slate-400 p-2 uppercase w-8">No</th>
                  <th className="border border-slate-400 p-2 text-left uppercase">Nama Siswa</th>
                  <th className="border border-slate-400 p-2 bg-green-600">Hadir</th>
                  <th className="border border-slate-400 p-2 bg-blue-600">Ijin</th>
                  <th className="border border-slate-400 p-2 bg-yellow-600">Sakit</th>
                  <th className="border border-slate-400 p-2 bg-red-600">Alfa</th>
                  <th className="border border-slate-400 p-2 bg-slate-700">Total</th>
                </tr>
              </thead>
              <tbody>
                {studentsInClass.map((student, idx) => {
                  const sRecords = filteredAttendance.flatMap(a => a.records).filter(r => r.studentId === student.id);
                  const h = sRecords.filter(r => r.status === 'Hadir').length;
                  const i = sRecords.filter(r => r.status === 'Ijin').length;
                  const s = sRecords.filter(r => r.status === 'Sakit').length;
                  const a = sRecords.filter(r => r.status === 'Alfa').length;
                  const total = h + i + s + a;
                  return (
                    <tr key={student.id} className="hover:bg-slate-50 transition-colors">
                      <td className="border border-slate-300 p-2 text-center font-mono">{idx + 1}</td>
                      <td className="border border-slate-300 p-2 text-left font-bold uppercase">{student.nama}</td>
                      <td className="border border-slate-300 p-2 text-center font-bold text-green-700">{h}</td>
                      <td className="border border-slate-300 p-2 text-center font-bold text-blue-700">{i}</td>
                      <td className="border border-slate-300 p-2 text-center font-bold text-yellow-700">{s}</td>
                      <td className="border border-slate-300 p-2 text-center font-bold text-red-700">{a}</td>
                      <td className="border border-slate-300 p-2 text-center font-black bg-slate-50">{total}</td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot className="bg-slate-100 font-black text-slate-900">
                <tr>
                  <td colSpan={2} className="border border-slate-300 p-3 text-right uppercase tracking-wider">Total Rekapitulasi Kelas</td>
                  <td className="border border-slate-300 p-3 text-center text-green-700">{grandAttendanceTotals.h}</td>
                  <td className="border border-slate-300 p-3 text-center text-blue-700">{grandAttendanceTotals.i}</td>
                  <td className="border border-slate-300 p-3 text-center text-yellow-700">{grandAttendanceTotals.s}</td>
                  <td className="border border-slate-300 p-3 text-center text-red-700">{grandAttendanceTotals.a}</td>
                  <td className="border border-slate-300 p-3 text-center bg-slate-200">{grandAttendanceTotals.total}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        );
      case 'Hasil Belajar (Individu)':
        return (
          <div className="space-y-16">
            {legerData.length > 0 ? legerData.map((student) => (
              <div key={student.id} className="border-4 border-slate-900 p-8 rounded-[2rem] break-inside-avoid mb-12 bg-white relative overflow-hidden">
                <div className="absolute top-0 right-0 p-6 opacity-5 pointer-events-none">
                  <Award className="w-32 h-32" />
                </div>
                
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4 border-b-2 border-slate-100 pb-6">
                  <div>
                    <h4 className="text-2xl font-black text-slate-900 uppercase tracking-tighter">{student.nama}</h4>
                    <p className="text-sm font-bold text-slate-400 uppercase tracking-[0.2em]">NISN: {student.nisn} | KELAS {student.kelas}</p>
                  </div>
                  <div className="flex items-center gap-4 bg-slate-900 text-white px-6 py-3 rounded-2xl">
                    <div className="text-right border-r border-white/20 pr-4">
                      <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Nilai Akhir</p>
                      <p className="text-3xl font-black">{student.average || '0'}</p>
                    </div>
                    <div className="pl-2">
                      {student.trend === 'up' && <TrendingUp className="w-8 h-8 text-green-400" />}
                      {student.trend === 'down' && <TrendingDown className="w-8 h-8 text-red-400" />}
                      {student.trend === 'stable' && <Minus className="w-8 h-8 text-blue-400" />}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-10">
                  {[
                    { label: 'Formatif', val: student.formatif, icon: Zap, color: 'text-orange-600', bg: 'bg-orange-50' },
                    { label: 'Sumatif', val: student.sumatif, icon: BookCheck, color: 'text-blue-600', bg: 'bg-blue-50' },
                    { label: 'STS', val: student.sts, icon: Star, color: 'text-yellow-600', bg: 'bg-yellow-50' },
                    { label: 'SAS', val: student.sas, icon: FileText, color: 'text-red-600', bg: 'bg-red-50' },
                    { label: 'Karakter', val: student.kepribadian, icon: ShieldCheck, color: 'text-green-600', bg: 'bg-green-50' },
                  ].map((cat, i) => (
                    <div key={i} className={`${cat.bg} p-4 rounded-2xl border-2 border-transparent hover:border-slate-200 transition-all text-center group`}>
                      <div className={`mx-auto w-10 h-10 ${cat.color} rounded-xl flex items-center justify-center mb-3 bg-white shadow-sm`}>
                        <cat.icon className="w-5 h-5" />
                      </div>
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{cat.label}</p>
                      <p className={`text-2xl font-black ${cat.color}`}>{cat.val || '-'}</p>
                    </div>
                  ))}
                </div>

                <div className="bg-slate-50 rounded-3xl p-6 border-2 border-slate-100">
                  <div className="flex items-center justify-between mb-4">
                    <h5 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-blue-600" /> Grafik Progres Capaian Pembelajaran
                    </h5>
                    <span className="text-[9px] font-bold text-slate-500 bg-white px-3 py-1 rounded-full border border-slate-200">Berdasarkan {student.allValues.length} entri nilai</span>
                  </div>
                  <ProgressChart data={student.allValues} />
                  <div className="mt-4 flex justify-between text-[9px] font-black text-slate-400 uppercase tracking-widest">
                    <span>Awal Semester</span>
                    <span>Capaian Terkini</span>
                  </div>
                </div>
              </div>
            )) : (
              <div className="p-12 text-center text-slate-400 italic">Data siswa tidak ditemukan untuk kelas ini</div>
            )}
          </div>
        );
    }
  };

  return (
    <div className="animate-fade-in space-y-6">
      <div className="bg-white rounded-3xl shadow-xl shadow-blue-100/30 p-6 md:p-8 border border-slate-100 print:hidden">
        <div className="flex items-center gap-3 mb-8">
          <div className="p-3 bg-blue-100 text-blue-600 rounded-2xl">
            <FileText className="w-7 h-7" />
          </div>
          <div>
            <h3 className="text-2xl font-black text-slate-800 tracking-tight">Pusat Laporan Terpadu</h3>
            <p className="text-slate-500 text-sm font-medium">Rekapitulasi nilai dan performa siswa otomatis.</p>
          </div>
        </div>

        <div className="bg-slate-50 rounded-3xl p-6 mb-10 border-2 border-slate-100 space-y-6">
          <div className="flex items-center gap-2 mb-2">
            <User className="w-4 h-4 text-slate-400" />
            <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Identitas Legalitas Dokumen</h4>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-1">
                <Building2 className="w-3 h-3" /> Satuan Pendidikan
              </label>
              <input 
                type="text"
                value={metaData.satuanPendidikan}
                onChange={(e) => setMetaData({...metaData, satuanPendidikan: e.target.value})}
                className="w-full p-3.5 bg-white border-2 border-slate-100 rounded-2xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none text-sm font-bold transition-all"
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-1">
                <Calendar className="w-3 h-3" /> Tahun Pelajaran
              </label>
              <input 
                type="text"
                value={metaData.tahunPelajaran}
                onChange={(e) => setMetaData({...metaData, tahunPelajaran: e.target.value})}
                placeholder="Contoh: 2024/2025"
                className="w-full p-3.5 bg-white border-2 border-slate-100 rounded-2xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none text-sm font-bold transition-all"
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-1">
                <User className="w-3 h-3" /> Nama Guru Pengampu
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
                <input 
                  type="text"
                  value={metaData.namaGuru}
                  onChange={(e) => setMetaData({...metaData, namaGuru: e.target.value})}
                  placeholder="Input Nama Lengkap..."
                  className="w-full pl-10 pr-4 py-3.5 bg-white border-2 border-slate-100 rounded-2xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none text-sm font-bold transition-all"
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-1">
                <Hash className="w-3 h-3" /> NIP / Identitas
              </label>
              <div className="relative">
                <Hash className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
                <input 
                  type="text"
                  value={metaData.nip}
                  onChange={(e) => setMetaData({...metaData, nip: e.target.value})}
                  placeholder="Input NIP..."
                  className="w-full pl-10 pr-4 py-3.5 bg-white border-2 border-slate-100 rounded-2xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none text-sm font-bold transition-all"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6 mb-10">
          <div className="space-y-3">
            <label className="text-sm font-bold text-slate-700 ml-1">Jenis Laporan Rekapitulasi</label>
            <div className="relative">
              <select 
                value={reportType}
                onChange={(e) => setReportType(e.target.value as any)}
                className="w-full p-4 bg-slate-100 border-2 border-slate-100 rounded-2xl font-bold text-slate-800 outline-none appearance-none"
              >
                <option value="Leger Kelas">Leger Kelas (Detail Per Kategori)</option>
                <option value="Hasil Belajar (Individu)">Hasil Belajar (Individu + Grafik)</option>
                <option value="Jurnal Mengajar">Jurnal Mengajar Terintegrasi</option>
                <option value="Rekap Absensi">Rekapitulasi Kehadiran Siswa</option>
              </select>
              <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 pointer-events-none" />
            </div>
          </div>
          <div className="space-y-3">
            <label className="text-sm font-bold text-slate-700 ml-1">Pilih Unit Kelas</label>
            <div className="relative">
              <select 
                value={selectedKelas}
                onChange={(e) => setSelectedKelas(e.target.value)}
                className="w-full p-4 bg-slate-100 border-2 border-slate-100 rounded-2xl font-bold text-slate-800 outline-none appearance-none"
              >
                <option value="">-- Pilih Kelas --</option>
                {classes.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 pointer-events-none" />
            </div>
          </div>
        </div>

        {selectedKelas && (
          <div className="flex flex-col md:flex-row gap-4 mb-8">
            <button 
              onClick={handleDownloadPDF} 
              disabled={isGenerating}
              className="flex-1 flex items-center justify-center gap-3 bg-red-600 text-white font-black py-5 rounded-2xl shadow-xl shadow-red-200 hover:bg-red-700 active:scale-95 transition-all uppercase tracking-widest text-sm disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" /> Menghasilkan PDF...
                </>
              ) : (
                <>
                  <Download className="w-5 h-5" /> Export PDF (Direct Download)
                </>
              )}
            </button>
            <button onClick={handleDownloadDOCX} className="flex-1 flex items-center justify-center gap-3 bg-slate-900 text-white font-black py-5 rounded-2xl shadow-xl shadow-slate-200 hover:bg-slate-800 active:scale-95 transition-all uppercase tracking-widest text-sm">
              <FileText className="w-5 h-5" /> Export Word (.doc)
            </button>
          </div>
        )}
      </div>

      {selectedKelas ? (
        <div className="bg-slate-300/30 p-4 md:p-12 rounded-[3rem] min-h-[800px] flex justify-center border-4 border-white shadow-inner">
          <div ref={reportContentRef} className="bg-white p-10 md:p-20 shadow-2xl w-full max-w-[210mm] min-h-[297mm] print-only relative flex flex-col border border-slate-100">
            <div className="text-center mb-10 border-b-[4px] border-slate-900 pb-8">
              <h2 className="text-3xl font-black uppercase tracking-tighter text-slate-900">{metaData.satuanPendidikan}</h2>
              <p className="text-[12px] font-black text-slate-500 uppercase tracking-[0.4em] mt-2">Laporan Hasil Penilaian Siswa Digital</p>
            </div>

            <div className="mb-8 flex justify-between items-end">
              <div>
                <h3 className="text-2xl font-black uppercase text-slate-900">{reportType}</h3>
                <span className="bg-slate-900 text-white text-[10px] px-2 py-0.5 font-black uppercase rounded">KELAS {selectedKelas}</span>
              </div>
              <div className="text-right text-[10px] font-bold text-slate-400 space-y-1">
                <p>TAHUN PELAJARAN: {metaData.tahunPelajaran}</p>
                <p>TANGGAL CETAK: {new Date().toLocaleDateString('id-ID')}</p>
              </div>
            </div>

            <div className="flex-1">
              {renderPreview()}
            </div>

            <div className="mt-20 flex justify-end">
              <div className="text-center w-72">
                <p className="text-[12px] font-black mb-24 uppercase text-slate-900">Guru Mata Pelajaran,</p>
                <div className="pt-2">
                  <p className="font-black text-sm uppercase text-slate-900 leading-none">{metaData.namaGuru || '................................'}</p>
                  <div className="h-0.5 bg-slate-900 w-full my-1"></div>
                  <p className="text-[11px] font-bold text-slate-500">{metaData.nip ? `NIP. ${metaData.nip}` : 'NIP. ................................'}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-32 text-slate-400 bg-white rounded-[2.5rem] border-4 border-dashed border-slate-100 print:hidden shadow-inner">
          <div className="p-8 bg-slate-50 rounded-full mb-6">
            <Search className="w-16 h-16 opacity-10" />
          </div>
          <p className="font-black text-slate-300 uppercase tracking-[0.3em] text-lg">Pilih Kelas Terlebih Dahulu</p>
        </div>
      )}
    </div>
  );
};

export default ReportView;
