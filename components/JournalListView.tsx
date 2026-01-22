
import React, { useState, useMemo, useEffect } from 'react';
import { 
  BookOpen, 
  Search, 
  Filter, 
  Calendar, 
  Layers, 
  ArrowRight, 
  Clock,
  Sparkles,
  ClipboardList,
  ChevronLeft,
  ChevronRight,
  MoreHorizontal
} from 'lucide-react';
import { JournalEntry } from '../types';

interface Props {
  journals: JournalEntry[];
  classes: string[];
}

const JournalListView: React.FC<Props> = ({ journals, classes }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterKelas, setFilterKelas] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  // Reset page ke 1 saat filter atau pencarian berubah
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, filterKelas]);

  const filteredJournals = useMemo(() => {
    return journals.filter(j => {
      const matchSearch = j.materi.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          j.cpTp.toLowerCase().includes(searchTerm.toLowerCase());
      const matchKelas = filterKelas === '' || j.kelas === filterKelas;
      return matchSearch && matchKelas;
    }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [journals, searchTerm, filterKelas]);

  // Logika Paginasi
  const totalPages = Math.ceil(filteredJournals.length / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredJournals.slice(indexOfFirstItem, indexOfLastItem);

  const getMetodeStyles = (metode: JournalEntry['metode']) => {
    switch (metode) {
      case 'Deep Learning': return 'bg-blue-50 text-blue-600 border-blue-100';
      case 'Tatap Muka': return 'bg-green-50 text-green-600 border-green-100';
      case 'Hybrid Learning': return 'bg-purple-50 text-purple-600 border-purple-100';
      default: return 'bg-slate-50 text-slate-600 border-slate-100';
    }
  };

  const handlePageChange = (newPage: number) => {
    setCurrentPage(newPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Helper untuk menghasilkan array halaman dengan elipsis
  const getPageNumbers = () => {
    const pages: (number | string)[] = [];
    const maxVisible = 5;

    if (totalPages <= maxVisible + 2) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      // Selalu tampilkan halaman pertama
      pages.push(1);

      if (currentPage > 3) {
        pages.push('...');
      }

      // Tampilkan halaman sekitar current page
      const start = Math.max(2, currentPage - 1);
      const end = Math.min(totalPages - 1, currentPage + 1);

      for (let i = start; i <= end; i++) {
        if (!pages.includes(i)) pages.push(i);
      }

      if (currentPage < totalPages - 2) {
        pages.push('...');
      }

      // Selalu tampilkan halaman terakhir
      if (!pages.includes(totalPages)) pages.push(totalPages);
    }
    return pages;
  };

  return (
    <div className="animate-fade-in space-y-8 pb-12">
      {/* Header & Search Section */}
      <div className="bg-white rounded-[2.5rem] shadow-2xl shadow-blue-900/5 p-6 md:p-8 border border-slate-100">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="p-4 bg-blue-600 text-white rounded-2xl shadow-lg shadow-blue-200">
              <ClipboardList className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-2xl font-black text-slate-900 uppercase tracking-tighter">Riwayat Jurnal</h3>
              <p className="text-slate-500 font-medium text-sm">Review aktivitas pengajaran Anda.</p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative group min-w-[200px]">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
              <input 
                type="text"
                placeholder="Cari materi..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-11 pr-4 py-3 bg-slate-50 border-2 border-slate-50 rounded-2xl focus:bg-white focus:border-blue-500 outline-none transition-all text-sm font-bold"
              />
            </div>
            <div className="relative group min-w-[150px]">
              <Filter className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
              <select 
                value={filterKelas}
                onChange={(e) => setFilterKelas(e.target.value)}
                className="w-full pl-11 pr-10 py-3 bg-slate-50 border-2 border-slate-50 rounded-2xl focus:bg-white focus:border-blue-500 outline-none appearance-none transition-all text-sm font-bold"
              >
                <option value="">Semua Kelas</option>
                {classes.map(c => <option key={c} value={c}>Kelas {c}</option>)}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Journal List */}
      {currentItems.length > 0 ? (
        <div className="grid gap-6">
          {currentItems.map((journal) => (
            <div key={journal.id} className="group bg-white rounded-[2rem] border border-slate-100 p-6 md:p-8 hover:shadow-2xl hover:shadow-blue-900/10 transition-all duration-300 relative overflow-hidden">
              {/* Decoration Aksen */}
              <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50/50 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl group-hover:bg-blue-100/50 transition-colors"></div>
              
              <div className="relative z-10">
                <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2 px-4 py-1.5 bg-slate-900 text-white rounded-full text-[10px] font-black uppercase tracking-widest shadow-lg shadow-slate-200">
                      <Layers className="w-3 h-3" /> Kelas {journal.kelas}
                    </div>
                    <div className={`px-4 py-1.5 border-2 rounded-full text-[10px] font-black uppercase tracking-widest ${getMetodeStyles(journal.metode)}`}>
                      {journal.metode}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-slate-400 font-bold text-xs">
                    <Calendar className="w-4 h-4" />
                    {new Date(journal.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                  </div>
                </div>

                <div className="mb-8">
                  <h4 className="text-2xl font-black text-slate-900 leading-tight mb-2 group-hover:text-blue-600 transition-colors">
                    {journal.materi}
                  </h4>
                  <div className="flex items-center gap-2 text-slate-400">
                    <Clock className="w-3.5 h-3.5" />
                    <span className="text-[10px] font-black uppercase tracking-widest">Tercatat Pukul {new Date(journal.date).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-8">
                  <div className="space-y-3">
                    <span className="text-[10px] font-black text-blue-500 uppercase tracking-[0.2em] flex items-center gap-2">
                      <Sparkles className="w-3 h-3" /> Capaian & Tujuan
                    </span>
                    <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100">
                      <p className="text-sm text-slate-600 font-medium leading-relaxed italic">
                        "{journal.cpTp}"
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <span className="text-[10px] font-black text-indigo-500 uppercase tracking-[0.2em] flex items-center gap-2">
                      <ArrowRight className="w-3 h-3" /> Rencana Tindak Lanjut
                    </span>
                    <div className="bg-indigo-50/30 rounded-2xl p-5 border border-indigo-100/50">
                      <p className="text-sm text-slate-600 font-medium leading-relaxed">
                        {journal.tindakLanjut}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-12 pb-6">
              <button 
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className="p-3 rounded-2xl border-2 border-slate-100 bg-white text-slate-400 hover:text-blue-600 hover:border-blue-200 disabled:opacity-30 disabled:cursor-not-allowed transition-all shadow-sm active:scale-90"
                aria-label="Previous Page"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>

              <div className="flex items-center gap-1.5 px-2 md:px-6">
                {getPageNumbers().map((page, i) => (
                  <React.Fragment key={i}>
                    {page === '...' ? (
                      <div className="px-2 text-slate-300">
                        <MoreHorizontal className="w-5 h-5" />
                      </div>
                    ) : (
                      <button
                        onClick={() => handlePageChange(Number(page))}
                        className={`w-10 h-10 rounded-xl text-xs font-black transition-all active:scale-90 ${
                          currentPage === page 
                          ? 'bg-blue-600 text-white shadow-lg shadow-blue-200' 
                          : 'text-slate-400 hover:bg-slate-100 border border-transparent hover:border-slate-200'
                        }`}
                      >
                        {page}
                      </button>
                    )}
                  </React.Fragment>
                ))}
              </div>

              <button 
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="p-3 rounded-2xl border-2 border-slate-100 bg-white text-slate-400 hover:text-blue-600 hover:border-blue-200 disabled:opacity-30 disabled:cursor-not-allowed transition-all shadow-sm active:scale-90"
                aria-label="Next Page"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="bg-white rounded-[3rem] border-4 border-dashed border-slate-100 p-20 flex flex-col items-center justify-center text-center">
          <div className="p-8 bg-slate-50 rounded-full mb-6">
            <BookOpen className="w-16 h-16 text-slate-200" />
          </div>
          <h4 className="text-xl font-black text-slate-400 uppercase tracking-widest">Belum Ada Catatan Jurnal</h4>
          <p className="text-slate-400 mt-2 max-w-sm font-medium">Data jurnal yang Anda simpan akan muncul di sini.</p>
        </div>
      )}
    </div>
  );
};

export default JournalListView;
