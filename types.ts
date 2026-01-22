
export interface Student {
  id: string;
  nama: string;
  kelas: string;
  nisn: string;
}

export interface JournalEntry {
  id: string;
  date: string;
  kelas: string;
  metode: 'Deep Learning' | 'Tatap Muka' | 'Hybrid Learning';
  cpTp: string; // Menggantikan refleksi
  materi: string; // Field baru
  tindakLanjut: string;
}

export interface GradeEntry {
  id: string;
  studentId: string;
  namaSiswa: string;
  kelas: string;
  jenisUjian: 'Formatif Harian' | 'Sumatif Bab' | 'Sumatif Tengah Semester' | 'Sumatif Akhir Semester' | 'Nilai Kepribadian';
  tujuanPembelajaran: string;
  materi: string;
  nilai: number;
}

export interface AttendanceRecord {
  date: string;
  kelas: string;
  records: {
    studentId: string;
    status: 'Hadir' | 'Ijin' | 'Sakit' | 'Alfa';
  }[];
}

export type ViewType = 'Jurnal' | 'DaftarJurnal' | 'Nilai' | 'Absen' | 'Laporan' | 'Setting' | 'Backup';
