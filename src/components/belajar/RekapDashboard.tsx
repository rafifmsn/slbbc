import { useEffect, useMemo, useState } from 'react';
import { TactileButton } from '../ui/TactileButton';
import {
  buildTelemetryCsv,
  clearTelemetryRecords,
  filterTelemetryRecords,
  formatModuleName,
  getKnownStudentNames,
  loadTelemetryRecords,
  type TelemetrySessionRecord,
} from '../../lib/belajar/telemetry';
import { buildTelemetryXlsx } from '../../lib/belajar/xlsxExport';
import type { ModuleId } from '../../lib/belajar/urlParams';

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

const PAGE_SIZE = 25;

export function RekapDashboard() {
  const [records, setRecords] = useState<TelemetrySessionRecord[]>([]);
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [selectedStudent, setSelectedStudent] = useState('__ALL__');
  const [page, setPage] = useState(1);
  const [confirmClear, setConfirmClear] = useState(false);

  useEffect(() => {
    setRecords(loadTelemetryRecords());
  }, []);

  useEffect(() => {
    setPage(1);
  }, [fromDate, toDate, selectedStudent]);

  const knownNames = useMemo(() => getKnownStudentNames(records), [records]);

  const filtered = useMemo(
    () =>
      filterTelemetryRecords(records, {
        fromDate: fromDate || undefined,
        toDate: toDate || undefined,
        studentName: selectedStudent,
      }),
    [fromDate, records, selectedStudent, toDate],
  );

  const stats = useMemo(() => {
    if (filtered.length === 0) {
      return { sessions: 0, avgAccuracy: 0, avgSeconds: 0, totalHints: 0 };
    }
    const accSum = filtered.reduce((s, r) => s + r.accuracyPercent, 0);
    const timeSum = filtered.reduce((s, r) => s + r.avgResponseTimeMs, 0);
    const hintsSum = filtered.reduce((s, r) => s + r.hintsUsed, 0);
    return {
      sessions: filtered.length,
      avgAccuracy: Math.round(accSum / filtered.length),
      avgSeconds: Number((timeSum / filtered.length / 1000).toFixed(1)),
      totalHints: hintsSum,
    };
  }, [filtered]);

  const dailyTrend = useMemo(() => {
    const byDate = new Map<string, { accSum: number; count: number }>();
    for (const r of filtered) {
      const cur = byDate.get(r.date) ?? { accSum: 0, count: 0 };
      cur.accSum += r.accuracyPercent;
      cur.count += 1;
      byDate.set(r.date, cur);
    }
    return Array.from(byDate.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-14)
      .map(([date, val]) => ({
        date,
        shortDate: date.slice(5),
        avgAccuracy: Math.round(val.accSum / val.count),
        sessions: val.count,
      }));
  }, [filtered]);

  const moduleBreakdown = useMemo(() => {
    const modules: ModuleId[] = ['bahasa', 'numerasi', 'pengetahuan'];
    return modules.map((mod) => {
      const rows = filtered.filter((r) => r.module === mod);
      const avg = rows.length
        ? Math.round(rows.reduce((s, r) => s + r.accuracyPercent, 0) / rows.length)
        : 0;
      return { module: mod, label: formatModuleName(mod), count: rows.length, avgAccuracy: avg };
    });
  }, [filtered]);

  const sortedNewest = useMemo(() => [...filtered].reverse(), [filtered]);
  const totalPages = Math.max(1, Math.ceil(sortedNewest.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageStart = (safePage - 1) * PAGE_SIZE;
  const visibleRows = useMemo(
    () => sortedNewest.slice(pageStart, pageStart + PAGE_SIZE),
    [pageStart, sortedNewest],
  );

  const getExportSuffix = () => {
    if (selectedStudent === '__ALL__') return '';
    if (selectedStudent === '__NAMED__') return '-dengan-nama';
    if (selectedStudent === '__ANON__') return '-tanpa-nama';
    return `-${selectedStudent.toLowerCase().replace(/\s+/g, '-')}`;
  };

  const handleExportXlsx = () => {
    if (!filtered.length) return;
    const bytes = buildTelemetryXlsx(filtered);
    const blob = new Blob([bytes.buffer as ArrayBuffer], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    });
    triggerDownload(blob, `rekap-slbbc${getExportSuffix()}.xlsx`);
  };

  const handleExportCsv = () => {
    if (!filtered.length) return;
    const csv = buildTelemetryCsv(filtered);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    triggerDownload(blob, `rekap-slbbc${getExportSuffix()}.csv`);
  };

  const handleClear = () => {
    clearTelemetryRecords();
    setRecords([]);
    setConfirmClear(false);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <a
            href="/belajar"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-ink-muted hover:text-ink"
          >
            <span aria-hidden="true">&larr;</span>
            <span>Kembali ke Hub Belajar</span>
          </a>
          <h1 className="mt-2 font-display text-2xl font-extrabold text-ink sm:text-3xl">
            Rekap Latihan &amp; Ekspor PPI (Lokal)
          </h1>
          <p className="mt-1 text-sm font-medium text-ink-muted">
            Seluruh riwayat tersimpan lokal di perangkat ini tanpa dikirim ke server mana pun.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <TactileButton variant="success" size="md" disabled={!filtered.length} onClick={handleExportXlsx}>
            Ekspor Excel (.xlsx)
          </TactileButton>
          <TactileButton variant="secondary" size="md" disabled={!filtered.length} onClick={handleExportCsv}>
            Ekspor CSV
          </TactileButton>
          <TactileButton variant="ghost" size="md" disabled={!filtered.length} onClick={() => window.print()}>
            Cetak / PDF
          </TactileButton>
        </div>
      </div>

      <section
        aria-label="Filter tanggal dan nama siswa"
        className="no-print hc-card mb-6 grid grid-cols-1 gap-4 rounded-3xl border-2 border-ink/10 bg-white p-5 sm:grid-cols-3"
      >
        <div>
          <label htmlFor="filter-from-date" className="block text-xs font-extrabold uppercase tracking-wide text-ink-muted">
            Dari Tanggal
          </label>
          <input
            id="filter-from-date"
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            className="mt-1.5 w-full rounded-xl border-2 border-ink/15 bg-cream px-3 py-2 text-sm font-semibold text-ink focus:border-brand-purple focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="filter-to-date" className="block text-xs font-extrabold uppercase tracking-wide text-ink-muted">
            Sampai Tanggal
          </label>
          <input
            id="filter-to-date"
            type="date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            className="mt-1.5 w-full rounded-xl border-2 border-ink/15 bg-cream px-3 py-2 text-sm font-semibold text-ink focus:border-brand-purple focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="filter-student" className="block text-xs font-extrabold uppercase tracking-wide text-ink-muted">
            Nama Siswa
          </label>
          <select
            id="filter-student"
            value={selectedStudent}
            onChange={(e) => setSelectedStudent(e.target.value)}
            className="mt-1.5 w-full rounded-xl border-2 border-ink/15 bg-cream px-3 py-2 text-sm font-semibold text-ink focus:border-brand-purple focus:bg-white focus:outline-none"
          >
            <option value="__ALL__">Semua Sesi</option>
            <option value="__NAMED__">Dengan Nama</option>
            <option value="__ANON__">Tanpa Nama (Anonim)</option>
            {knownNames.length > 0 ? (
              <optgroup label="Per Siswa">
                {knownNames.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </optgroup>
            ) : null}
          </select>
        </div>
      </section>

      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="hc-card rounded-3xl border-2 border-brand-purple/20 bg-white p-5">
          <p className="font-display text-3xl font-extrabold text-brand-purple">{stats.sessions}</p>
          <p className="mt-1 text-xs font-bold text-ink-muted">Total Sesi</p>
        </div>
        <div className="hc-card rounded-3xl border-2 border-brand-green/20 bg-white p-5">
          <p className="font-display text-3xl font-extrabold text-brand-green">{stats.avgAccuracy}%</p>
          <p className="mt-1 text-xs font-bold text-ink-muted">Rata-rata Akurasi</p>
        </div>
        <div className="hc-card rounded-3xl border-2 border-brand-blue/20 bg-white p-5">
          <p className="font-display text-3xl font-extrabold text-brand-blue">{stats.avgSeconds} dtk</p>
          <p className="mt-1 text-xs font-bold text-ink-muted">Rata-rata Waktu / Soal</p>
        </div>
        <div className="hc-card rounded-3xl border-2 border-brand-orange/25 bg-white p-5">
          <p className="font-display text-3xl font-extrabold text-brand-orange">{stats.totalHints}</p>
          <p className="mt-1 text-xs font-bold text-ink-muted">Total Petunjuk Dipakai</p>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="hc-card rounded-3xl border-2 border-ink/10 bg-white p-10 text-center">
          <p className="font-display text-lg font-extrabold text-ink">Belum ada data sesi yang cocok</p>
          <p className="mt-1 text-sm font-medium text-ink-muted">
            Selesaikan satu ronde latihan di Bahasa Indonesia, Numerasi, atau Pengetahuan Umum agar progres tercatat otomatis di sini.
          </p>
        </div>
      ) : (
        <>
          <div className="mb-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="hc-card rounded-3xl border-2 border-ink/10 bg-white p-5 lg:col-span-7">
              <h2 className="font-display text-base font-extrabold text-ink">
                Tren Akurasi Harian (Baseline vs. Perkembangan)
              </h2>
              <div className="mt-4 overflow-x-auto">
                <svg
                  viewBox="0 0 560 190"
                  className="h-44 w-full min-w-[360px]"
                  role="img"
                  aria-label="Grafik batang rata-rata akurasi harian"
                >
                  {[0, 50, 100].map((tick) => {
                    const y = 150 - tick * 1.25;
                    return (
                      <g key={tick}>
                        <line x1="36" y1={y} x2="548" y2={y} stroke="#E4E4E7" strokeWidth="1" />
                        <text x="30" y={y + 4} textAnchor="end" fontSize="10" fill="#52525B">
                          {tick}%
                        </text>
                      </g>
                    );
                  })}
                  {dailyTrend.map((point, idx) => {
                    const slotWidth = Math.min(48, 500 / Math.max(1, dailyTrend.length));
                    const barWidth = Math.max(14, slotWidth - 12);
                    const x = 44 + idx * slotWidth;
                    const barH = Math.max(4, point.avgAccuracy * 1.25);
                    const y = 150 - barH;
                    return (
                      <g key={point.date}>
                        <rect x={x} y={y} width={barWidth} height={barH} rx="6" fill="#835DFF" />
                        <text x={x + barWidth / 2} y={y - 5} textAnchor="middle" fontSize="10" fontWeight="700" fill="#18181B">
                          {point.avgAccuracy}%
                        </text>
                        <text x={x + barWidth / 2} y="168" textAnchor="middle" fontSize="9.5" fill="#52525B">
                          {point.shortDate}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>
            </div>

            <div className="hc-card rounded-3xl border-2 border-ink/10 bg-white p-5 lg:col-span-5">
              <h2 className="font-display text-base font-extrabold text-ink">
                Ringkasan Per Modul
              </h2>
              <div className="mt-4 space-y-4">
                {moduleBreakdown.map((item) => {
                  const barColor =
                    item.module === 'bahasa'
                      ? 'bg-brand-purple'
                      : item.module === 'numerasi'
                        ? 'bg-brand-blue'
                        : 'bg-brand-orange';
                  return (
                    <div key={item.module}>
                      <div className="flex items-center justify-between text-sm font-bold text-ink">
                        <span>{item.label}</span>
                        <span>
                          {item.avgAccuracy}% ({item.count} sesi)
                        </span>
                      </div>
                      <div className="mt-1.5 h-3 w-full overflow-hidden rounded-full bg-cream-dark">
                        <div className={`h-full rounded-full ${barColor}`} style={{ width: `${item.avgAccuracy}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="hc-card overflow-hidden rounded-3xl border-2 border-ink/10 bg-white">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-ink/10 bg-cream text-xs font-extrabold uppercase text-ink-muted">
                    <th className="px-4 py-3">Tanggal</th>
                    <th className="px-4 py-3">Nama Siswa</th>
                    <th className="px-4 py-3">Modul</th>
                    <th className="px-4 py-3">Level</th>
                    <th className="px-4 py-3">Skor</th>
                    <th className="px-4 py-3">Akurasi</th>
                    <th className="px-4 py-3">Petunjuk</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleRows.map((r) => (
                    <tr key={r.id} className="border-b border-ink/10 last:border-b-0">
                      <td className="px-4 py-3 font-semibold text-ink">{r.date}</td>
                      <td className="px-4 py-3 font-bold text-ink">{r.studentName || 'Anonim'}</td>
                      <td className="px-4 py-3 text-ink">{formatModuleName(r.module)}</td>
                      <td className="px-4 py-3 text-ink-muted">Level {r.levelNumber}</td>
                      <td className="px-4 py-3 font-bold text-ink">
                        {r.correctCount}/{r.totalCount}
                      </td>
                      <td className="px-4 py-3 font-extrabold text-brand-purple">{r.accuracyPercent}%</td>
                      <td className="px-4 py-3 text-ink-muted">{r.hintsUsed}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {sortedNewest.length > PAGE_SIZE ? (
              <div className="no-print flex flex-wrap items-center justify-between gap-3 border-t border-ink/10 bg-cream/60 px-4 py-3 text-xs font-bold text-ink-muted">
                <span>
                  Menampilkan {pageStart + 1}-{Math.min(pageStart + PAGE_SIZE, sortedNewest.length)} dari {sortedNewest.length} sesi
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={safePage <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="rounded-xl border border-ink/15 bg-white px-3 py-1.5 text-xs font-extrabold text-ink hover:border-brand-purple disabled:opacity-40"
                  >
                    Sebelumnya
                  </button>
                  <span className="text-ink">
                    Hal {safePage} / {totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={safePage >= totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    className="rounded-xl border border-ink/15 bg-white px-3 py-1.5 text-xs font-extrabold text-ink hover:border-brand-purple disabled:opacity-40"
                  >
                    Berikutnya
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        </>
      )}

      {records.length > 0 ? (
        <div className="no-print mt-6 flex justify-end">
          {confirmClear ? (
            <div className="flex items-center gap-2 rounded-2xl border-2 border-brand-red/30 bg-white px-4 py-2.5">
              <span className="text-xs font-bold text-ink">Hapus seluruh riwayat lokal?</span>
              <TactileButton variant="danger" size="md" onClick={handleClear}>
                Ya, Hapus
              </TactileButton>
              <TactileButton variant="ghost" size="md" onClick={() => setConfirmClear(false)}>
                Batal
              </TactileButton>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="text-xs font-bold text-ink-muted underline hover:text-brand-red"
            >
              Bersihkan riwayat perangkat ini
            </button>
          )}
        </div>
      ) : null}
    </div>
  );
}
