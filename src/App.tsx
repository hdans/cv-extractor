import { useState, useCallback } from 'react';
import { UploadZone } from './components/UploadZone';
import { ProfileCard } from './components/ProfileCard';
import { extractTextFromPdf } from './pdfExtractor';
import { parseCV, type CandidateProfile } from './cvParser';

type AppState = 'idle' | 'extracting' | 'success' | 'error';

function downloadJson(profile: CandidateProfile, filename: string) {
  const blob = new Blob([JSON.stringify(profile, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename.replace(/\.pdf$/i, '_extracted.json');
  a.click();
  URL.revokeObjectURL(url);
}

export default function App() {
  const [state, setState] = useState<AppState>('idle');
  const [fileName, setFileName] = useState<string>('');
  const [pageCount, setPageCount] = useState<number>(0);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [profile, setProfile] = useState<CandidateProfile | null>(null);

  const handleFile = useCallback(async (file: File) => {
    setState('extracting');
    setFileName(file.name);
    setProfile(null);
    setErrorMsg('');

    const result = await extractTextFromPdf(file);

    if (result.error || !result.text) {
      setState('error');
      setErrorMsg(result.error ?? 'Could not extract text from this PDF.');
      return;
    }

    setPageCount(result.pageCount);
    const parsed = parseCV(result.text);
    setProfile(parsed);
    setState('success');
  }, []);

  const handleReset = () => {
    setState('idle');
    setFileName('');
    setProfile(null);
    setErrorMsg('');
    setPageCount(0);
  };

  return (
    <div className="min-h-screen bg-gray-50 font-sans">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <div>
              <h1 className="text-base font-semibold text-gray-900 leading-none">CV Intelligence</h1>
              <p className="text-xs text-gray-500 mt-0.5">Resume extraction &amp; organisation</p>
            </div>
          </div>
          <span className="text-xs bg-amber-100 text-amber-700 px-2.5 py-1 rounded-full font-medium">
            Basic extraction — no AI
          </span>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Left panel — Upload */}
          <aside className="lg:col-span-1 space-y-4">
            <div className="bg-white rounded-xl border border-gray-200 p-5">
              <h2 className="text-sm font-semibold text-gray-700 mb-1">Upload CV</h2>
              <p className="text-xs text-gray-400 mb-4">
                PDF only. Processing happens entirely in your browser — your data never leaves this page.
              </p>
              <UploadZone onFile={handleFile} disabled={state === 'extracting'} />

              {/* Status */}
              {state === 'extracting' && (
                <div className="mt-4 flex items-center gap-3 text-sm text-blue-700 bg-blue-50 rounded-lg px-4 py-3">
                  <svg className="w-4 h-4 animate-spin flex-shrink-0" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  <span>Extracting <strong>{fileName}</strong>…</span>
                </div>
              )}

              {state === 'success' && (
                <div className="mt-4 bg-green-50 rounded-lg px-4 py-3 space-y-1">
                  <p className="text-sm font-medium text-green-700 flex items-center gap-1.5">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    Extracted successfully
                  </p>
                  <p className="text-xs text-green-600">{fileName} · {pageCount} page{pageCount !== 1 ? 's' : ''}</p>
                </div>
              )}

              {state === 'error' && (
                <div className="mt-4 bg-red-50 rounded-lg px-4 py-3">
                  <p className="text-sm font-medium text-red-700 flex items-center gap-1.5">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                        d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
                    </svg>
                    Extraction failed
                  </p>
                  <p className="text-xs text-red-500 mt-1">{errorMsg}</p>
                </div>
              )}
            </div>

            {/* Actions */}
            {state === 'success' && profile && (
              <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-3">
                <h3 className="text-sm font-semibold text-gray-700">Actions</h3>
                <button
                  onClick={() => downloadJson(profile, fileName)}
                  className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2.5 rounded-lg transition-colors"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                      d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                  Export as JSON
                </button>
                <button
                  onClick={handleReset}
                  className="w-full flex items-center justify-center gap-2 bg-white hover:bg-gray-50 text-gray-600 text-sm font-medium px-4 py-2.5 rounded-lg border border-gray-200 transition-colors"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                      d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                  Upload another CV
                </button>
              </div>
            )}

            {(state === 'error') && (
              <button
                onClick={handleReset}
                className="w-full flex items-center justify-center gap-2 bg-white hover:bg-gray-50 text-gray-600 text-sm font-medium px-4 py-2.5 rounded-lg border border-gray-200 transition-colors"
              >
                Try again
              </button>
            )}

            {/* Disclaimer */}
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
              <p className="text-xs text-amber-700 leading-relaxed">
                <strong>Basic extraction:</strong> Fields are detected using text pattern matching, not AI.
                Results depend on the CV's formatting. Missing fields are marked "Not found in CV".
              </p>
            </div>
          </aside>

          {/* Right panel — Results */}
          <section className="lg:col-span-2">
            {state === 'idle' && (
              <div className="bg-white rounded-xl border border-dashed border-gray-300 p-12 flex flex-col items-center justify-center text-center min-h-64">
                <svg className="w-12 h-12 text-gray-300 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1}
                    d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                <h3 className="text-base font-medium text-gray-500">No candidate loaded</h3>
                <p className="text-sm text-gray-400 mt-1">Upload a PDF CV on the left to extract candidate information.</p>
              </div>
            )}

            {state === 'extracting' && (
              <div className="bg-white rounded-xl border border-gray-200 p-12 flex flex-col items-center justify-center min-h-64 gap-4">
                <div className="w-12 h-12 rounded-full border-4 border-blue-200 border-t-blue-600 animate-spin" />
                <p className="text-sm text-gray-500">Reading and parsing CV…</p>
              </div>
            )}

            {state === 'error' && (
              <div className="bg-white rounded-xl border border-red-200 p-12 flex flex-col items-center justify-center min-h-64 gap-3 text-center">
                <svg className="w-12 h-12 text-red-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                    d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
                </svg>
                <div>
                  <h3 className="text-base font-medium text-gray-700">Could not process this PDF</h3>
                  <p className="text-sm text-gray-500 mt-1">{errorMsg}</p>
                </div>
              </div>
            )}

            {state === 'success' && profile && <ProfileCard profile={profile} />}
          </section>
        </div>
      </main>

      <footer className="mt-16 border-t border-gray-200 py-6 text-center">
        <p className="text-xs text-gray-400">CV Intelligence — client-side PDF extraction MVP · No data is uploaded to any server</p>
      </footer>
    </div>
  );
}
