import React, { useEffect, useState } from 'react';
import { Check, Download, FileText, Smartphone, Upload, X } from 'lucide-react';
import { Language } from '../types/island';
import { formatFileSize } from '../utils/islandLogic';

interface MobileTransferViewProps {
  code: string;
  direction: 'download' | 'upload';
  lang: Language;
  localFallbackFile?: {
    name: string;
    sizeLabel: string;
    content?: string;
    dataUrl?: string;
  };
  onClose?: () => void;
  onSimulateUploadSuccess?: (file: {
    name: string;
    sizeLabel: string;
    content?: string;
    dataUrl?: string;
  }) => void;
}

export const MobileTransferView: React.FC<MobileTransferViewProps> = ({
  code,
  direction,
  lang,
  localFallbackFile,
  onClose,
  onSimulateUploadSuccess,
}) => {
  const [record, setRecord] = useState<{
    fileName: string;
    sizeLabel: string;
    textContent?: string;
    contentBase64?: string;
  } | null>(
    localFallbackFile
      ? {
          fileName: localFallbackFile.name,
          sizeLabel: localFallbackFile.sizeLabel,
          textContent: localFallbackFile.content,
          contentBase64: localFallbackFile.dataUrl,
        }
      : null,
  );
  const [loading, setLoading] = useState(direction === 'download' && !localFallbackFile);
  const [uploadedDone, setUploadedDone] = useState(false);
  const [noteText, setNoteText] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (direction !== 'download' || localFallbackFile) return;
    let active = true;
    fetch(`/api/transfer/${encodeURIComponent(code)}`)
      .then((res) => {
        if (!res.ok) throw new Error('Not found');
        return res.json();
      })
      .then((data) => {
        if (!active) return;
        setRecord(data.record);
        setLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setErrorMsg(
          lang === 'ar'
            ? 'انتهت صلاحية الرابط أو غير موجود.'
            : 'Transfer link expired or unavailable.',
        );
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [code, direction, lang, localFallbackFile]);

  const handleDownload = () => {
    if (!record) return;
    if (!localFallbackFile) {
      window.location.href = `/api/transfer/${encodeURIComponent(code)}/download`;
      return;
    }
    const href =
      record.contentBase64 ||
      URL.createObjectURL(
        new Blob([record.textContent || record.fileName], { type: 'text/plain' }),
      );
    const a = document.createElement('a');
    a.href = href;
    a.download = record.fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  const handlePhoneFileSelect = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const file = fileList[0];
    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : undefined;
      const payload = {
        fileName: file.name,
        sizeLabel: formatFileSize(file.size),
        mimeType: file.type || 'application/octet-stream',
        contentBase64: dataUrl,
      };
      try {
        await fetch(`/api/transfer/${encodeURIComponent(code)}/upload`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      } catch {
        // Simulated preview fallback works directly
      }
      onSimulateUploadSuccess?.({
        name: payload.fileName,
        sizeLabel: payload.sizeLabel,
        dataUrl,
      });
      setUploadedDone(true);
    };
    reader.readAsDataURL(file);
  };

  const handleSendNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteText.trim()) return;
    const payload = {
      fileName: 'Phone-Note.txt',
      sizeLabel: `${noteText.trim().length} ch`,
      mimeType: 'text/plain',
      textContent: noteText.trim(),
    };
    try {
      await fetch(`/api/transfer/${encodeURIComponent(code)}/upload`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
    } catch {
      // Simulated fallback
    }
    onSimulateUploadSuccess?.({
      name: payload.fileName,
      sizeLabel: payload.sizeLabel,
      content: payload.textContent,
    });
    setUploadedDone(true);
  };

  return (
    <div
      dir={lang === 'ar' ? 'rtl' : 'ltr'}
      className="flex min-h-[380px] w-full max-w-sm flex-col justify-between rounded-3xl border border-slate-800 bg-[#0B111C] p-6 text-slate-100 shadow-2xl"
    >
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-500/15 text-sky-400">
              <Smartphone className="h-5 w-5" />
            </span>
            <div>
              <div className="text-sm font-semibold text-white">WinIsland Drop</div>
              <div className="font-mono text-[11px] text-slate-400">#{code}</div>
            </div>
          </div>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close phone view"
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {direction === 'download' ? (
          loading ? (
            <div className="py-10 text-center text-xs text-slate-400">
              {lang === 'ar' ? 'جاري تحميل بيانات الملف...' : 'Loading shared file...'}
            </div>
          ) : errorMsg || !record ? (
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-xs text-rose-300">
              {errorMsg}
            </div>
          ) : (
            <div className="space-y-4 pt-2">
              <div className="flex items-center gap-3 rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
                <FileText className="h-7 w-7 shrink-0 text-sky-400" />
                <div className="min-w-0">
                  <div dir="ltr" className="truncate text-sm font-semibold text-white">
                    {record.fileName}
                  </div>
                  <div className="font-mono text-xs text-slate-400">
                    {record.sizeLabel}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={handleDownload}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-sky-500 px-4 py-3 text-sm font-semibold text-slate-950 hover:bg-sky-400"
              >
                <Download className="h-4 w-4" />
                <span>
                  {lang === 'ar' ? 'تنزيل الملف على الهاتف' : 'Download to Phone'}
                </span>
              </button>
            </div>
          )
        ) : uploadedDone ? (
          <div className="space-y-3 py-8 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400">
              <Check className="h-6 w-6" />
            </div>
            <div className="text-sm font-semibold text-white">
              {lang === 'ar'
                ? 'تم الإرسال إلى Dynamic Island!'
                : 'Sent to Windows Dynamic Island!'}
            </div>
            <p className="text-xs text-slate-400">
              {lang === 'ar'
                ? 'تحقق من رف الملفات على شاشة الكمبيوتر.'
                : 'Check the Shelf on your Windows desktop.'}
            </p>
          </div>
        ) : (
          <div className="space-y-4 pt-2">
            <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-slate-700 bg-slate-900/50 p-6 text-center transition-colors hover:border-sky-500">
              <Upload className="h-6 w-6 text-sky-400" />
              <span className="text-xs font-medium text-white">
                {lang === 'ar'
                  ? 'اختر ملفاً أو صورة من الهاتف للإرسال'
                  : 'Pick a file or photo from phone'}
              </span>
              <input
                type="file"
                className="hidden"
                onChange={(e) => handlePhoneFileSelect(e.target.files)}
              />
            </label>

            <form onSubmit={handleSendNote} className="space-y-2">
              <input
                type="text"
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                placeholder={
                  lang === 'ar' ? 'أو ابعت نص / رابط للكمبيوتر...' : 'Or send text / link to PC...'
                }
                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2.5 text-xs text-white placeholder:text-slate-500 focus:border-sky-500 focus:outline-none"
              />
              <button
                type="submit"
                className="w-full rounded-xl bg-sky-500 px-4 py-2.5 text-xs font-semibold text-slate-950 hover:bg-sky-400"
              >
                {lang === 'ar' ? 'إرسال إلى الجزيرة' : 'Send to Island'}
              </button>
            </form>
          </div>
        )}
      </div>

      <div className="pt-4 text-center text-[11px] text-slate-500">
        WinIsland QR Transfer
      </div>
    </div>
  );
};
