
import React, { useState, useMemo } from 'react';
import { UserCheck, CheckCircle, Search } from 'lucide-react';
import { Student, AttendanceRecord } from '../types';

interface Props {
  students: Student[];
  classes: string[];
  onSave: (record: AttendanceRecord) => void;
}

const AttendanceView: React.FC<Props> = ({ students, classes, onSave }) => {
  const [selectedKelas, setSelectedKelas] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [attendanceMap, setAttendanceMap] = useState<Record<string, AttendanceRecord['records'][0]['status']>>({});
  const [submitted, setSubmitted] = useState(false);

  const filteredStudents = useMemo(() => {
    return students.filter(s => s.kelas === selectedKelas);
  }, [students, selectedKelas]);

  const handleStatusChange = (studentId: string, status: AttendanceRecord['records'][0]['status']) => {
    setAttendanceMap(prev => ({ ...prev, [studentId]: status }));
  };

  const handleSave = () => {
    if (!selectedKelas) return;

    const records: AttendanceRecord['records'] = filteredStudents.map(s => ({
      studentId: s.id,
      status: attendanceMap[s.id] || 'Hadir'
    }));

    onSave({
      date,
      kelas: selectedKelas,
      records
    });

    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 3000);
  };

  return (
    <div className="animate-fade-in">
      <div className="bg-white rounded-2xl shadow-sm p-6 md:p-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 bg-blue-100 text-blue-600 rounded-xl">
            <UserCheck className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-slate-800">Absensi Siswa</h3>
            <p className="text-slate-500 text-sm">Catat kehadiran siswa secara kolektif per kelas.</p>
          </div>
        </div>

        {submitted && (
          <div className="mb-6 p-4 bg-green-50 border border-green-200 text-green-700 rounded-xl flex items-center gap-3 animate-bounce">
            <CheckCircle className="w-5 h-5" />
            <span>Absensi hari ini berhasil disimpan!</span>
          </div>
        )}

        <div className="grid md:grid-cols-2 gap-4 mb-8">
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">Pilih Kelas</label>
            <select 
              value={selectedKelas}
              onChange={(e) => {
                setSelectedKelas(e.target.value);
                setAttendanceMap({});
              }}
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
            >
              <option value="">-- Pilih Kelas --</option>
              {classes.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">Tanggal</label>
            <input 
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>
        </div>

        {selectedKelas ? (
          <div className="space-y-4">
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-600 uppercase font-semibold">
                  <tr>
                    <th className="px-4 py-3">Nama Siswa</th>
                    <th className="px-4 py-3 text-center">Hadir</th>
                    <th className="px-4 py-3 text-center">Ijin</th>
                    <th className="px-4 py-3 text-center">Sakit</th>
                    <th className="px-4 py-3 text-center">Alfa</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredStudents.map(student => (
                    <tr key={student.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-4 py-4 font-medium">{student.nama}</td>
                      {['Hadir', 'Ijin', 'Sakit', 'Alfa'].map((status) => (
                        <td key={status} className="px-4 py-4 text-center">
                          <input 
                            type="radio"
                            name={`attend-${student.id}`}
                            checked={(attendanceMap[student.id] || 'Hadir') === status}
                            onChange={() => handleStatusChange(student.id, status as any)}
                            className="w-5 h-5 text-blue-600 border-slate-300 focus:ring-blue-500"
                          />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <button 
              onClick={handleSave}
              className="w-full mt-6 bg-blue-600 text-white font-bold py-4 rounded-xl shadow-lg shadow-blue-200 hover:bg-blue-700 active:scale-[0.98] transition-all"
            >
              Simpan Data Absensi
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-12 text-slate-400 bg-slate-50 rounded-2xl border-2 border-dashed">
            <Search className="w-12 h-12 mb-3 opacity-20" />
            <p>Silakan pilih kelas untuk menampilkan daftar siswa</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AttendanceView;
