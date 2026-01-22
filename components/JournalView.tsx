
import React, { useState } from 'react';
import { BookOpen, CheckCircle, FileSignature, Layers } from 'lucide-react';
import { JournalEntry } from '../types';

interface Props {
  classes: string[];
  onSave: (entry: JournalEntry) => void;
}

const JournalView: React.FC<Props> = ({ classes, onSave }) => {
  const [formData, setFormData] = useState({
    kelas: '',
    metode: 'Tatap Muka' as JournalEntry['metode'],
    cpTp: '',
    materi: '',
    tindakLanjut: ''
  });

  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.kelas) {
      alert('Silakan pilih kelas terlebih dahulu.');
      return;
    }
    const newEntry: JournalEntry = {
      id: Date.now().toString(),
      date: new Date().toISOString(),
      ...formData
    };
    onSave(newEntry);
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 3000);
    setFormData({
      kelas: '',
      metode: 'Tatap Muka',
      cpTp: '',
      materi: '',
      tindakLanjut: ''
    });
  };

  return (
    <div className="animate-fade-in">
      <div className="bg-white rounded-2xl shadow-sm p-6 md:p-8 border border-slate-100">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 bg-blue-100 text-blue-600 rounded-xl">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-slate-800">Form Jurnal Mengajar</h3>
            <p className="text-slate-500 text-sm">Catat aktivitas pembelajaran harian Anda dengan spesifik.</p>
          </div>
        </div>

        {submitted && (
          <div className="mb-6 p-4 bg-green-50 border border-green-200 text-green-700 rounded-xl flex items-center gap-3 animate-bounce">
            <CheckCircle className="w-5 h-5" />
            <span className="font-bold">Jurnal mengajar berhasil disimpan!</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700 uppercase tracking-wider flex items-center gap-2">
                <Layers className="w-4 h-4 text-blue-500" /> Pilih Kelas
              </label>
              <select 
                value={formData.kelas}
                onChange={(e) => setFormData({ ...formData, kelas: e.target.value })}
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                required
              >
                <option value="">-- Pilih Kelas --</option>
                {classes.length > 0 ? (
                  classes.map(c => <option key={c} value={c}>{c}</option>)
                ) : (
                  <option disabled>Upload data master di menu Setting</option>
                )}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700 uppercase tracking-wider flex items-center gap-2">
                <FileSignature className="w-4 h-4 text-blue-500" /> Metode Pembelajaran
              </label>
              <select 
                value={formData.metode}
                onChange={(e) => setFormData({ ...formData, metode: e.target.value as any })}
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all"
              >
                <option value="Deep Learning">Deep Learning</option>
                <option value="Tatap Muka">Tatap Muka</option>
                <option value="Hybrid Learning">Hybrid Learning</option>
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-700 uppercase tracking-wider">Materi Disampaikan</label>
            <input 
              type="text"
              value={formData.materi}
              onChange={(e) => setFormData({ ...formData, materi: e.target.value })}
              placeholder="Contoh: Pengenalan Aljabar Linear, Teks Eksposisi, dll."
              className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
              required
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-700 uppercase tracking-wider">CP / TP (Capaian & Tujuan Pembelajaran)</label>
            <textarea 
              value={formData.cpTp}
              onChange={(e) => setFormData({ ...formData, cpTp: e.target.value })}
              placeholder="Tuliskan Capaian Pembelajaran atau Tujuan Pembelajaran yang ingin dicapai hari ini..."
              className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none min-h-[120px]"
              required
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-700 uppercase tracking-wider">Tindak Lanjut</label>
            <textarea 
              value={formData.tindakLanjut}
              onChange={(e) => setFormData({ ...formData, tindakLanjut: e.target.value })}
              placeholder="Evaluasi singkat dan rencana perbaikan untuk pertemuan berikutnya..."
              className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none min-h-[100px]"
              required
            />
          </div>

          <button 
            type="submit"
            className="w-full bg-blue-600 text-white font-black py-4 rounded-xl shadow-lg shadow-blue-200 hover:bg-blue-700 active:scale-[0.98] transition-all uppercase tracking-widest"
          >
            Simpan Data Jurnal
          </button>
        </form>
      </div>
    </div>
  );
};

export default JournalView;
