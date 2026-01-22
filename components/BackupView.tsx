
import React, { useRef, useState } from 'react';
import { Database, Download, Upload, AlertTriangle, CheckCircle2, FileJson, Clock, HardDrive } from 'lucide-react';
import { Student, JournalEntry, GradeEntry, AttendanceRecord } from '../types';

interface AppData {
  students: Student[];
  journals: JournalEntry[];
  grades: GradeEntry[];
  attendance: AttendanceRecord[];
}

interface Props {
  data: AppData;
  onRestore: (data: AppData) => void;
}

const BackupView: React.FC<Props> = ({ data, onRestore }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [restoreStatus, setRestoreStatus] = useState<{ type: 'success' | 'error' | 'idle', message: string }>({
    type: 'idle',
    message: ''
  });

  const handleBackup = () => {
    try {
      const backupData = JSON.stringify(data);
      const blob = new Blob([backupData], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      
      const timestamp = new Date().toISOString().split('T')[0];
      const link = document.createElement('a');
      link.href = url;
      link.download = `JurnalKu_Backup_${timestamp}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
      // Simpan waktu backup terakhir di localStorage
      localStorage.setItem('jurnalku_last_backup', new Date().toLocaleString());
    } catch (error) {
      alert('Gagal melakukan backup data.');
    }
  };

  const handleRestore = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!confirm('Peringatan: Proses ini akan menghapus data yang ada saat ini dan menggantikannya dengan data dari file backup. Lanjutkan?')) {
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const content = event.target?.result as string;
        const parsed = JSON.parse(content);

        // Validasi struktur data minimal
        if (parsed.students && Array.isArray(parsed.students)) {
          onRestore(parsed);
          setRestoreStatus({
            type: 'success',
            message: `Berhasil! ${parsed.students.length} data siswa dan riwayat lainnya telah dipulihkan.`
          });
          setTimeout(() => setRestoreStatus({ type: 'idle', message: '' }), 5000);
        } else {
          throw new Error('Format file tidak valid.');
        }
      } catch (error) {
        setRestoreStatus({
          type: 'error',
          message: 'Gagal memulihkan data. Pastikan file adalah backup asli dari JurnalKu.'
        });
      }
    };
    reader.readAsText(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const lastBackup = localStorage.getItem('jurnalku_last_backup') || 'Belum pernah';

  return (
    <div className="animate-fade-in space-y-8 pb-12">
      <div className="bg-white rounded-3xl shadow-xl shadow-blue-100/50 p-6 md:p-10 border border-slate-100">
        <div className="flex items-center gap-4 mb-10">
          <div className="p-4 bg-gradient-to-br from-indigo-600 to-blue-700 text-white rounded-2xl shadow-lg shadow-blue-200">
            <Database className="w-7 h-7" />
          </div>
          <div>
            <h3 className="text-2xl font-black text-slate-900 tracking-tight">Backup & Restore Data</h3>
            <p className="text-slate-500 text-sm font-medium">Amankan data jurnal mengajar Anda secara berkala.</p>
          </div>
        </div>

        {restoreStatus.type !== 'idle' && (
          <div className={`mb-8 p-5 rounded-2xl border-2 animate-in slide-in-from-top-4 ${
            restoreStatus.type === 'success' ? 'bg-green-50 border-green-100 text-green-800' : 'bg-red-50 border-red-100 text-red-800'
          }`}>
            <div className="flex items-center gap-3">
              {restoreStatus.type === 'success' ? <CheckCircle2 className="w-6 h-6" /> : <AlertTriangle className="w-6 h-6" />}
              <span className="font-bold">{restoreStatus.message}</span>
            </div>
          </div>
        )}

        <div className="grid md:grid-cols-2 gap-8">
          {/* Section Backup */}
          <div className="relative group">
            <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-[2rem] blur opacity-20 group-hover:opacity-40 transition duration-500"></div>
            <div className="relative bg-white border border-slate-100 p-8 rounded-[2rem] h-full flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center mb-6">
                  <Download className="w-6 h-6" />
                </div>
                <h4 className="text-xl font-black text-slate-800 mb-2">Backup Database</h4>
                <p className="text-sm text-slate-500 leading-relaxed mb-8">
                  Unduh seluruh data (Siswa, Jurnal, Nilai, Absensi) ke dalam satu file ringan. Simpan file ini di tempat yang aman.
                </p>
                
                <div className="flex items-center gap-3 mb-8 bg-slate-50 p-4 rounded-2xl">
                  <Clock className="w-4 h-4 text-slate-400" />
                  <div className="flex flex-col">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Backup Terakhir</span>
                    <span className="text-xs font-bold text-slate-700">{lastBackup}</span>
                  </div>
                </div>
              </div>

              <button 
                onClick={handleBackup}
                className="w-full bg-blue-600 text-white font-black py-4 rounded-2xl shadow-lg shadow-blue-200 hover:bg-blue-700 active:scale-95 transition-all flex items-center justify-center gap-3 uppercase tracking-widest text-sm"
              >
                <Download className="w-5 h-5" /> Download Backup
              </button>
            </div>
          </div>

          {/* Section Restore */}
          <div className="relative group">
            <div className="absolute -inset-0.5 bg-gradient-to-r from-orange-500 to-amber-500 rounded-[2rem] blur opacity-10 group-hover:opacity-30 transition duration-500"></div>
            <div className="relative bg-white border border-slate-100 p-8 rounded-[2rem] h-full flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 bg-orange-50 text-orange-600 rounded-xl flex items-center justify-center mb-6">
                  <Upload className="w-6 h-6" />
                </div>
                <h4 className="text-xl font-black text-slate-800 mb-2">Restore Database</h4>
                <p className="text-sm text-slate-500 leading-relaxed mb-8">
                  Pulihkan data dari file backup yang telah diunduh sebelumnya. Pastikan file berformat <span className="font-bold text-slate-700">.json</span> asli JurnalKu.
                </p>

                <div className="flex items-start gap-3 mb-8 bg-red-50 p-4 rounded-2xl border border-red-100">
                  <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                  <p className="text-[11px] font-bold text-red-700 leading-tight">
                    PERHATIAN: Data saat ini akan terhapus dan digantikan sepenuhnya oleh data dari file backup.
                  </p>
                </div>
              </div>

              <input 
                type="file" 
                accept=".json" 
                ref={fileInputRef} 
                onChange={handleRestore} 
                className="hidden" 
              />
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="w-full bg-slate-900 text-white font-black py-4 rounded-2xl shadow-lg shadow-slate-200 hover:bg-slate-800 active:scale-95 transition-all flex items-center justify-center gap-3 uppercase tracking-widest text-sm"
              >
                <Upload className="w-5 h-5" /> Pilih File & Restore
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Statistik Data Ringkas */}
      <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-[2.5rem] p-8 md:p-12 text-white shadow-2xl relative overflow-hidden">
        <div className="absolute right-0 top-0 opacity-10 -translate-y-1/4 translate-x-1/4">
          <HardDrive className="w-64 h-64" />
        </div>
        
        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-10">
          <div className="flex-1 space-y-4">
            <h4 className="text-3xl font-black tracking-tight leading-none uppercase">Ringkasan Aset Data</h4>
            <p className="text-slate-400 font-medium max-w-md">Berikut adalah total entri yang saat ini tersimpan di memori aplikasi dan siap untuk di-backup.</p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 w-full md:w-auto">
            {[
              { label: 'Siswa', value: data.students.length, icon: FileJson },
              { label: 'Jurnal', value: data.journals.length, icon: FileJson },
              { label: 'Nilai', value: data.grades.length, icon: FileJson },
              { label: 'Absen', value: data.attendance.length, icon: FileJson },
            ].map((stat, i) => (
              <div key={i} className="bg-white/10 backdrop-blur-md border border-white/10 p-5 rounded-3xl text-center">
                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 block mb-1">{stat.label}</span>
                <span className="text-2xl font-black text-white">{stat.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default BackupView;
