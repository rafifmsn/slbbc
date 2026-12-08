import { useEffect, useState } from 'react';
import { TactileButton } from '../ui/TactileButton';
import {
  clearByokConfig,
  DEFAULT_OPENROUTER_MODEL,
  loadByokConfig,
  saveByokConfig,
  type ReasoningEffort,
} from '../../lib/ai/byokStore';
import {
  DEFAULT_AI_FEW_SHOT_EXAMPLES,
  DEFAULT_AI_SYSTEM_PROMPT,
} from '../../lib/ai/openrouter';

interface TeacherSettingsModalProps {
  open: boolean;
  onClose: () => void;
}

const DEFAULT_MODEL = DEFAULT_OPENROUTER_MODEL;

export function TeacherSettingsModal({ open, onClose }: TeacherSettingsModalProps) {
  const [apiKey, setApiKey] = useState('');
  const [model, setModel] = useState(DEFAULT_MODEL);
  const [reasoningEffort, setReasoningEffort] = useState<ReasoningEffort>('none');
  const [systemPrompt, setSystemPrompt] = useState('');
  const [fewShotExamples, setFewShotExamples] = useState('');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setStatusMessage(null);
    loadByokConfig().then((cfg) => {
      if (cfg) {
        setApiKey(cfg.apiKey);
        setModel(cfg.model);
        setReasoningEffort(cfg.reasoningEffort ?? 'none');
        setSystemPrompt(cfg.systemPrompt ?? '');
        setFewShotExamples(cfg.fewShotExamples ?? '');
      } else {
        setApiKey('');
        setModel(DEFAULT_MODEL);
        setReasoningEffort('none');
        setSystemPrompt('');
        setFewShotExamples('');
      }
    });
  }, [open]);

  if (!open) return null;

  const handleSave = async (event: { preventDefault(): void }) => {
    event.preventDefault();
    if (!apiKey.trim()) {
      await clearByokConfig();
      setStatusMessage('Kunci API dihapus. Ringkasan sesi akan tetap berjalan tanpa AI.');
      return;
    }
    await saveByokConfig({
      provider: 'openrouter',
      apiKey: apiKey.trim(),
      model: model.trim() || DEFAULT_MODEL,
      reasoningEffort,
      systemPrompt: systemPrompt.trim() || undefined,
      fewShotExamples: fewShotExamples.trim() || undefined,
    });
    setStatusMessage('Pengaturan BYOK OpenRouter tersimpan lokal di browser ini.');
  };

  const handleClear = async () => {
    await clearByokConfig();
    setApiKey('');
    setModel(DEFAULT_MODEL);
    setReasoningEffort('none');
    setSystemPrompt('');
    setFewShotExamples('');
    setStatusMessage('Kunci API lokal telah dihapus.');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="teacher-settings-title"
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-ink/50 p-4 backdrop-blur-xs"
    >
      <div className="hc-card my-auto w-full max-w-lg rounded-[2rem] border-2 border-ink/15 bg-white p-6 shadow-xl sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="teacher-settings-title" className="font-display text-2xl font-extrabold text-ink">
              Pengaturan Guru (Opsional AI)
            </h2>
            <p className="mt-1 text-sm text-ink-muted">
              Kunci API OpenRouter disimpan khusus di IndexedDB perangkat ini dan hanya digunakan untuk ringkasan anonim di akhir sesi.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pengaturan guru"
            className="rounded-xl border border-ink/15 px-3 py-1.5 text-sm font-bold text-ink hover:bg-cream"
          >
            Tutup
          </button>
        </div>

        <form onSubmit={handleSave} className="mt-5 space-y-4">
          <div>
            <label htmlFor="openrouter-api-key" className="block text-sm font-bold text-ink">
              OpenRouter API Key (BYOK)
            </label>
            <input
              id="openrouter-api-key"
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="sk-or-v1-..."
              autoComplete="off"
              className="mt-1.5 w-full rounded-xl border-2 border-ink/15 bg-cream px-3.5 py-2.5 text-sm font-semibold text-ink focus:border-brand-purple focus:bg-white focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label htmlFor="openrouter-model" className="block text-sm font-bold text-ink">
                Model OpenRouter
              </label>
              <input
                id="openrouter-model"
                type="text"
                value={model}
                onChange={(e) => setModel(e.target.value)}
                placeholder={DEFAULT_MODEL}
                className="mt-1.5 w-full rounded-xl border-2 border-ink/15 bg-cream px-3.5 py-2.5 text-sm font-semibold text-ink focus:border-brand-purple focus:bg-white focus:outline-none"
              />
              <p className="mt-1 text-xs text-ink-muted">
                Saran cepat: <code>tencent/hy4-flash</code>, <code>google/gemini-2.5-flash</code>, <code>qwen/qwen3-30b-a3b</code>
              </p>
            </div>

            <div>
              <label htmlFor="openrouter-reasoning" className="block text-sm font-bold text-ink">
                Reasoning Effort
              </label>
              <select
                id="openrouter-reasoning"
                value={reasoningEffort}
                onChange={(e) => setReasoningEffort(e.target.value as ReasoningEffort)}
                className="mt-1.5 w-full rounded-xl border-2 border-ink/15 bg-cream px-3 py-2.5 text-sm font-semibold text-ink focus:border-brand-purple focus:bg-white focus:outline-none"
              >
                <option value="none">none (Instan)</option>
                <option value="low">low</option>
                <option value="medium">medium</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="openrouter-system-prompt" className="block text-sm font-bold text-ink">
              System Prompt Kustom (Opsional)
            </label>
            <textarea
              id="openrouter-system-prompt"
              rows={2}
              value={systemPrompt}
              onChange={(e) => setSystemPrompt(e.target.value)}
              placeholder={DEFAULT_AI_SYSTEM_PROMPT}
              className="mt-1.5 w-full rounded-xl border-2 border-ink/15 bg-cream px-3.5 py-2 text-xs font-medium text-ink focus:border-brand-purple focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="openrouter-few-shot" className="block text-sm font-bold text-ink">
              Contoh Few-Shot (Opsional)
            </label>
            <textarea
              id="openrouter-few-shot"
              rows={2}
              value={fewShotExamples}
              onChange={(e) => setFewShotExamples(e.target.value)}
              placeholder={DEFAULT_AI_FEW_SHOT_EXAMPLES}
              className="mt-1.5 w-full rounded-xl border-2 border-ink/15 bg-cream px-3.5 py-2 text-xs font-medium text-ink focus:border-brand-purple focus:bg-white focus:outline-none"
            />
          </div>

          {statusMessage ? (
            <p role="status" className="rounded-xl bg-brand-green/12 px-3.5 py-2.5 text-xs font-bold text-brand-green-dark">
              {statusMessage}
            </p>
          ) : null}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <TactileButton variant="ghost" size="md" onClick={handleClear}>
              Hapus Kunci
            </TactileButton>
            <TactileButton type="submit" variant="primary" size="md">
              Simpan Pengaturan
            </TactileButton>
          </div>
        </form>
      </div>
    </div>
  );
}
