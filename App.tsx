
import React, { useState, useEffect } from 'react';
import { 
  BookOpen, 
  GraduationCap, 
  UserCheck, 
  FileText, 
  Settings as SettingsIcon,
  Database,
  Menu,
  X,
  ExternalLink,
  ShieldCheck,
  ClipboardList,
  MessageCircle
} from 'lucide-react';
import { Student, JournalEntry, GradeEntry, AttendanceRecord, ViewType } from './types';
import JournalView from './components/JournalView';
import JournalListView from './components/JournalListView';
import GradeView from './components/GradeView';
import AttendanceView from './components/AttendanceView';
import ReportView from './components/ReportView';
import SettingsView from './components/SettingsView';
import BackupView from './components/BackupView';

// Komponen Iklan Reusable dengan ID asli ca-pub-5516165062061973
const AdSlot: React.FC<{ variant?: 'sidebar' | 'content' }> = ({ variant = 'content' }) => {
  useEffect(() => {
    try {
      // @ts-ignore
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch (e) {
      // Quiet fail if adblock is active
    }
  }, []);

  if (variant === 'sidebar') {
    return (
      <div className="px-4 py-4 my-2 print-hidden no-print">
        <div className="bg-gradient-to-br from-slate-50 to-blue-50/30 border border-slate-100 rounded-2xl p-3 flex flex-col items-center shadow-sm">
          <div className="flex items-center gap-1.5 mb-2 opacity-40">
            <ShieldCheck className="w-3 h-3" />
            <span className="text-[8px] font-black text-slate-400 uppercase tracking-[0.2em]">Partner Sponsor</span>
          </div>
          {/* Container Iklan Sidebar dengan Real ID */}
          <div className="w-full bg-slate-100/50 rounded-lg overflow-hidden min-h-[150px] flex items-center justify-center">
            <ins className="adsbygoogle"
                 style={{ display: 'block', width: '100%', height: '150px' }}
                 data-ad-client="ca-pub-5516165062061973"
                 data-ad-slot="auto"
                 data-ad-format="rectangle"></ins>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mt-16 mb-12 print-hidden no-print">
      <div className="relative group">
        <div className="absolute -inset-1 bg-gradient-to-r from-blue-100 to-indigo-100 rounded-[2rem] blur opacity-20 group-hover:opacity-40 transition duration-500"></div>
        <div className="relative bg-white/40 backdrop-blur-sm border-2 border-dashed border-slate-200 rounded-[2rem] p-8 flex flex-col items-center">
          <div className="flex items-center gap-2 mb-6">
            <div className="h-px w-8 bg-slate-200"></div>
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Ruang Iklan JurnalKu</span>
            <div className="h-px w-8 bg-slate-200"></div>
          </div>
          
          {/* Slot Iklan Horizontal Content dengan Real ID */}
          <div className="w-full min-h-[90px] flex items-center justify-center">
            <ins className="adsbygoogle"
                 style={{ display: 'block' }}
                 data-ad-client="ca-pub-5516165062061973"
                 data-ad-slot="auto"
                 data-ad-format="auto"
                 data-full-width-responsive="true"></ins>
          </div>
          
          <p className="mt-6 text-[9px] font-bold text-slate-300 uppercase tracking-widest italic text-center">
            Dukungan sponsor membantu kami menjaga JurnalKu tetap gratis bagi guru Indonesia.
          </p>
        </div>
      </div>
    </div>
  );
};

const App: React.FC = () => {
  const [activeView, setActiveView] = useState<ViewType>('Jurnal');
  const [students, setStudents] = useState<Student[]>([]);
  const [journals, setJournals] = useState<JournalEntry[]>([]);
  const [grades, setGrades] = useState<GradeEntry[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    const savedData = localStorage.getItem('jurnalku_data');
    if (savedData) {
      const parsed = JSON.parse(savedData);
      setStudents(parsed.students || []);
      setJournals(parsed.journals || []);
      setGrades(parsed.grades || []);
      setAttendance(parsed.attendance || []);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('jurnalku_data', JSON.stringify({ students, journals, grades, attendance }));
  }, [students, journals, grades, attendance]);

  const classes = Array.from(new Set(students.map(s => s.kelas))).sort();

  const resetAll = () => {
    if (confirm('Apakah Anda yakin ingin menghapus semua data? Tindakan ini tidak dapat dibatalkan.')) {
      setStudents([]);
      setJournals([]);
      setGrades([]);
      setAttendance([]);
      localStorage.removeItem('jurnalku_data');
      alert('Semua data berhasil direset.');
    }
  };

  const menuItems = [
    { id: 'Jurnal', label: 'Input Jurnal', icon: BookOpen },
    { id: 'DaftarJurnal', label: 'Daftar Jurnal', icon: ClipboardList },
    { id: 'Nilai', label: 'Nilai', icon: GraduationCap },
    { id: 'Absen', label: 'Absensi', icon: UserCheck },
    { id: 'Laporan', label: 'Laporan', icon: FileText },
    { id: 'Setting', label: 'Setting', icon: SettingsIcon },
    { id: 'Backup', label: 'Backup', icon: Database },
    { id: 'Hubungi', label: 'Hubungi', icon: MessageCircle, isExternal: true },
  ];

  const mobileBottomNavItems = [
    { id: 'Jurnal', label: 'Jurnal', icon: BookOpen },
    { id: 'Nilai', label: 'Nilai', icon: GraduationCap },
    { id: 'Absen', label: 'Absen', icon: UserCheck },
    { id: 'Laporan', label: 'Laporan', icon: FileText },
    { id: 'Setting', label: 'Setting', icon: SettingsIcon },
  ];

  const renderContent = () => {
    switch (activeView) {
      case 'Jurnal':
        return <JournalView classes={classes} onSave={(entry) => setJournals([...journals, entry])} />;
      case 'DaftarJurnal':
        return <JournalListView journals={journals} classes={classes} />;
      case 'Nilai':
        return <GradeView students={students} classes={classes} journals={journals} onSave={(grade) => setGrades([...grades, grade])} />;
      case 'Absen':
        return <AttendanceView students={students} classes={classes} onSave={(record) => setAttendance([...attendance, record])} />;
      case 'Laporan':
        return <ReportView students={students} journals={journals} grades={grades} attendance={attendance} classes={classes} />;
      case 'Setting':
        return <SettingsView students={students} setStudents={setStudents} onReset={resetAll} />;
      case 'Backup':
        return (
          <BackupView 
            data={{ students, journals, grades, attendance }} 
            onRestore={(restoredData) => {
              setStudents(restoredData.students);
              setJournals(restoredData.journals);
              setGrades(restoredData.grades);
              setAttendance(restoredData.attendance);
            }} 
          />
        );
      default:
        return <JournalView classes={classes} onSave={(entry) => setJournals([...journals, entry])} />;
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-blue-50 text-slate-900">
      {/* Mobile Top Header */}
      <header className="md:hidden flex items-center justify-between p-4 bg-blue-600 text-white shadow-md sticky top-0 z-50 print:hidden">
        <div className="flex items-center gap-2">
          <BookOpen className="w-6 h-6" />
          <h1 className="text-xl font-bold tracking-tighter uppercase">JurnalKu</h1>
        </div>
        <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-2 active:scale-90 transition-transform">
          {isSidebarOpen ? <X /> : <Menu />}
        </button>
      </header>

      {/* Desktop Sidebar & Mobile Side Nav */}
      <div className="flex flex-1">
        <aside className={`
          fixed inset-y-0 left-0 z-[60] w-64 bg-white border-r flex flex-col transform transition-transform duration-300 md:relative md:translate-x-0 print:hidden
          ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        `}>
          <div className="hidden md:flex flex-col items-center p-8 bg-blue-600 text-white mb-2">
            <BookOpen className="w-12 h-12 mb-2" />
            <h1 className="text-2xl font-black uppercase tracking-tighter">JurnalKu</h1>
            <p className="text-blue-100 text-[10px] font-bold uppercase tracking-widest opacity-80">Teaching Companion</p>
          </div>

          <nav className="mt-2 px-4 space-y-2 flex-grow overflow-y-auto custom-scrollbar pb-6">
            {menuItems.map((item) => (
              <React.Fragment key={item.id}>
                <button
                  onClick={() => {
                    if ('isExternal' in item && item.isExternal) {
                      window.open('https://wa.me/6285248481527', '_blank');
                    } else {
                      setActiveView(item.id as ViewType);
                    }
                    setIsSidebarOpen(false);
                  }}
                  className={`w-full flex items-center gap-4 px-4 py-3 rounded-2xl transition-all duration-200 ${
                    activeView === item.id 
                    ? 'bg-blue-600 text-white shadow-xl shadow-blue-200 font-bold' 
                    : 'text-slate-500 hover:bg-blue-50 hover:text-blue-600 font-medium'
                  }`}
                >
                  <item.icon className="w-5 h-5" />
                  <span className="tracking-tight text-sm uppercase font-black">{item.label}</span>
                </button>
                {/* Sisipkan Iklan Tepat di bawah Hubungi (Menu Terakhir) */}
                {item.id === 'Hubungi' && (
                  <div className="mt-8">
                    <AdSlot variant="sidebar" />
                  </div>
                )}
              </React.Fragment>
            ))}
          </nav>
        </aside>

        {/* Backdrop for mobile sidebar */}
        {isSidebarOpen && (
          <div 
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[55] md:hidden print:hidden" 
            onClick={() => setIsSidebarOpen(false)}
          />
        )}

        {/* Main Content Area */}
        <main className="flex-1 p-0 md:p-8 max-w-6xl mx-auto w-full pb-[calc(5rem+env(safe-area-inset-bottom))] md:pb-12">
          <header className="hidden md:flex justify-between items-center mb-10 border-b border-slate-200 pb-6 print:hidden">
            <h2 className="text-3xl font-black text-slate-900 uppercase tracking-tighter">{activeView}</h2>
            <div className="flex items-center gap-4 text-slate-400">
              <span className="text-xs font-black uppercase tracking-widest bg-white px-4 py-2 rounded-full shadow-sm border border-slate-100">
                {new Date().toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
              </span>
            </div>
          </header>
          
          <div className="relative px-4 md:px-0 mt-6 md:mt-0">
            {renderContent()}
            
            {/* Iklan Bawah Konten dengan Real ID */}
            <AdSlot variant="content" />
          </div>
        </main>
      </div>

      {/* Mobile Bottom Navigation - Optimized */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-xl border-t border-slate-100 flex justify-around items-center px-2 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] z-[50] print:hidden shadow-[0_-10px_30px_rgba(0,0,0,0.05)] rounded-t-[2.5rem]">
        {mobileBottomNavItems.map((item) => (
          <button
            key={item.id}
            onClick={() => {
              setActiveView(item.id as ViewType);
              setIsSidebarOpen(false);
            }}
            className={`relative flex flex-col items-center gap-1 flex-1 py-1 transition-all duration-300 active:scale-90 ${
              activeView === item.id ? 'text-blue-600' : 'text-slate-400'
            }`}
          >
            {/* Indikator Aktif (Dot) */}
            {activeView === item.id && (
              <div className="absolute -top-3 w-1.5 h-1.5 bg-blue-600 rounded-full shadow-[0_0_10px_rgba(37,99,235,0.6)] animate-pulse" />
            )}
            
            <div className={`p-2 rounded-2xl transition-all duration-300 ${activeView === item.id ? 'bg-blue-50 shadow-inner' : ''}`}>
              <item.icon className={`w-6 h-6 transition-transform duration-300 ${activeView === item.id ? 'scale-110 stroke-[2.5px]' : 'stroke-[1.5px]'}`} />
            </div>
            
            <span className={`text-[10px] font-black uppercase tracking-tight transition-all duration-300 ${
              activeView === item.id ? 'opacity-100 translate-y-0 scale-100' : 'opacity-60 translate-y-0.5 scale-95'
            }`}>
              {item.label}
            </span>
          </button>
        ))}
      </nav>
    </div>
  );
};

export default App;
