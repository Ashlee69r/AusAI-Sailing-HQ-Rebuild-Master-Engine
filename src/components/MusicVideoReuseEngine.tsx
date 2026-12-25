import React, { useState } from 'react';
import {
  Video,
  Music,
  Scissors,
  Copy,
  Check,
  Film,
  Radio,
  Download,
} from 'lucide-react';
import { PUBLIC_BUILD_EPISODES } from '../data/masterRebuildData';
import { PublicEpisode } from '../types';
import { usePersistedState } from '../hooks/usePersistedState';
import { copyTextToClipboard } from '../utils/workspaceBackup';
import { triggerTextDownload } from '../utils/executiveExport';
import {
  getFfmpegAudioFilter,
  sanitizeMediaFilename,
  sanitizeMediaTimestamp,
} from '../utils/ausaiCalculators';

interface CreatorPrefs {
  selectedClipLength: number;
  aspectRatio: '9:16' | '16:9' | '1:1';
  effectType: string;
  startTimestamp?: string;
  sourceFileName?: string;
}

export const MusicVideoReuseEngine: React.FC = () => {
  const [prefs, setPrefs] = usePersistedState<CreatorPrefs>('creator_ffmpeg_prefs', {
    selectedClipLength: 2,
    aspectRatio: '9:16',
    effectType: 'SPEED_RAMP_BEAT_SYNC',
    startTimestamp: '00:01:14.500',
    sourceFileName: 'Tellemthatsme_Master.mp4',
  });
  const [episodeStatuses, setEpisodeStatuses] = usePersistedState<Record<number, PublicEpisode['status']>>(
    'creator_episode_statuses',
    {}
  );
  const [copiedFfmpeg, setCopiedFfmpeg] = useState<boolean>(false);

  const { selectedClipLength, aspectRatio, effectType } = prefs;
  const startTimestamp = prefs.startTimestamp ?? '00:01:14.500';
  const sourceFileName = prefs.sourceFileName ?? 'Tellemthatsme_Master.mp4';

  const generateFfmpegCommand = () => {
    let scaleFilter = 'scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920';
    if (aspectRatio === '1:1') scaleFilter = 'scale=1080:1080:force_original_aspect_ratio=increase,crop=1080:1080';
    if (aspectRatio === '16:9') scaleFilter = 'scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2';

    const ptsFilter =
      effectType === 'SLOW_MO_PUNCH'
        ? 'setpts=1.25*PTS'
        : effectType === 'REVERSE_REWIND'
        ? 'reverse'
        : effectType === 'COLOUR_GRADE_CYBERPUNK'
        ? 'eq=contrast=1.15:saturation=1.25'
        : 'setpts=0.85*PTS';

    const audioFilter = getFfmpegAudioFilter(effectType);
    const cleanFile = sanitizeMediaFilename(sourceFileName);
    const cleanStart = sanitizeMediaTimestamp(startTimestamp);
    const baseName = cleanFile.replace(/\.[^.]+$/, '') || 'Tellemthatsme_Hook';

    return `# AusAI Micro-Clip Slice Engine (${selectedClipLength}s cut @ ${aspectRatio})
# Source: 18 Master Tellemthatsme Videos -> ${aspectRatio} Clips
ffmpeg -ss ${cleanStart} -i "X:\\ai\\media\\${cleanFile}" \`
  -t ${selectedClipLength}.000 \`
  -vf "${scaleFilter},${ptsFilter}" \`
  -af "${audioFilter}" \`
  -c:v libx264 -preset fast -crf 22 \`
  -c:a aac -b:a 192k \`
  "X:\\ai\\output\\shorts\\${baseName}_Clip_${selectedClipLength}s_${aspectRatio.replace(':', '_')}.mp4"`;
  };

  const handleCopy = async () => {
    await copyTextToClipboard(generateFfmpegCommand());
    setCopiedFfmpeg(true);
    setTimeout(() => setCopiedFfmpeg(false), 2000);
  };

  const handleDownloadScript = () => {
    const filename = `AusAI_Slice_${selectedClipLength}s_${aspectRatio.replace(':', 'x')}.ps1`;
    triggerTextDownload(generateFfmpegCommand() + '\n', filename, 'text/plain;charset=utf-8');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="p-5 rounded-lg bg-zinc-900/60 border border-zinc-800">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2 text-xs font-mono text-purple-400 mb-1">
              <Video className="w-4 h-4" />
              <span>MEDIA TRANSFORMATION &amp; CREATOR ENGINE</span>
            </div>
            <h2 className="text-lg font-bold text-white font-mono">
              Music Video Reuse Pipeline &amp; Public Build Studio
            </h2>
            <p className="text-xs text-zinc-400 mt-1 max-w-2xl">
              Tellemthatsme media leverage: Repurpose existing 18 master videos into dozens of 1–3s micro-clips without costly re-filming. Pair with the public build documentary.
            </p>
          </div>

          <div className="text-purple-400 text-xs font-mono">
            ARTIST: TELLEMTHATSME · 200+ TRACKS
          </div>
        </div>
      </div>

      {/* Micro-Clip Slicer & FFmpeg Pipeline Builder */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 space-y-4">
          <div className="p-5 rounded-lg bg-zinc-950 border border-zinc-800 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
              <h3 className="text-xs font-mono font-bold text-white uppercase tracking-wider flex items-center space-x-2">
                <Scissors className="w-4 h-4 text-purple-400" />
                <span>Micro-Clip Slicer Parameters</span>
              </h3>
              <span className="text-[11px] font-mono text-zinc-500">FFmpeg Local GPU</span>
            </div>

            <div className="space-y-1.5 font-mono text-xs">
              <span className="text-zinc-400 text-[10px] block">TARGET ASPECT RATIO</span>
              <div className="grid grid-cols-3 gap-2">
                {(['9:16', '16:9', '1:1'] as const).map((ratio) => (
                  <button
                    type="button"
                    key={ratio}
                    aria-pressed={aspectRatio === ratio}
                    onClick={() => setPrefs((prev) => ({ ...prev, aspectRatio: ratio }))}
                    className={`py-1.5 px-3 rounded text-center border transition-colors ${
                      aspectRatio === ratio
                        ? 'bg-zinc-800 border-purple-500 text-purple-400 font-bold'
                        : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    {ratio === '9:16' ? '9:16 Shorts' : ratio === '16:9' ? '16:9 Wide' : '1:1 Square'}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5 font-mono text-xs">
              <span className="text-zinc-400 text-[10px] block">CUT DURATION (MICRO HOOK)</span>
              <div className="grid grid-cols-3 gap-2">
                {[1, 2, 3].map((sec) => (
                  <button
                    type="button"
                    key={sec}
                    aria-pressed={selectedClipLength === sec}
                    onClick={() => setPrefs((prev) => ({ ...prev, selectedClipLength: sec }))}
                    className={`py-1.5 px-3 rounded text-center border transition-colors ${
                      selectedClipLength === sec
                        ? 'bg-zinc-800 border-purple-500 text-purple-400 font-bold'
                        : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    {sec} Second Clip
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 font-mono text-xs">
              <div>
                <label htmlFor="creator-source-file" className="text-zinc-400 text-[10px] block mb-1">SOURCE VIDEO FILE</label>
                <input
                  id="creator-source-file"
                  type="text"
                  value={sourceFileName}
                  onChange={(e) => setPrefs((prev) => ({ ...prev, sourceFileName: e.target.value }))}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded p-2 text-zinc-200 focus:outline-none focus:border-purple-500/60"
                />
              </div>
              <div>
                <label htmlFor="creator-start-ts" className="text-zinc-400 text-[10px] block mb-1">START TIMESTAMP (-ss)</label>
                <input
                  id="creator-start-ts"
                  type="text"
                  value={startTimestamp}
                  onChange={(e) => setPrefs((prev) => ({ ...prev, startTimestamp: e.target.value }))}
                  placeholder="00:01:14.500"
                  className="w-full bg-zinc-900 border border-zinc-800 rounded p-2 text-zinc-200 focus:outline-none focus:border-purple-500/60"
                />
              </div>
            </div>

            <div className="space-y-1.5 font-mono text-xs">
              <label htmlFor="creator-effect-select" className="text-zinc-400 text-[10px] block">CREATIVE TREATMENT</label>
              <select
                id="creator-effect-select"
                value={effectType}
                onChange={(e) => setPrefs((prev) => ({ ...prev, effectType: e.target.value }))}
                className="w-full bg-zinc-900 border border-zinc-800 rounded p-2 text-zinc-200 focus:outline-none"
              >
                <option value="SPEED_RAMP_BEAT_SYNC">Speed Ramp (0.85x on beat transients)</option>
                <option value="SLOW_MO_PUNCH">Slow-Motion Punch (1.25x PTS stretch)</option>
                <option value="REVERSE_REWIND">Micro-Reverse Snap</option>
                <option value="COLOUR_GRADE_CYBERPUNK">High-Contrast Maritime Grade</option>
              </select>
            </div>

            <div className="p-3 rounded bg-zinc-900/60 border border-zinc-800 text-[11px] text-zinc-400 font-sans space-y-1">
              <div className="flex items-center space-x-1.5 text-purple-400 font-mono font-bold">
                <Music className="w-3.5 h-3.5" />
                <span>Demucs Stem Sync</span>
              </div>
              <p>
                Local Demucs model isolates kick drum &amp; snare transients, aligning video cut boundaries automatically to musical tempo with zero editing overhead.
              </p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 space-y-4">
          <div className="p-5 rounded-lg bg-zinc-950 border border-zinc-800 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
              <h3 className="text-xs font-mono font-bold text-white uppercase tracking-wider flex items-center space-x-2">
                <Film className="w-4 h-4 text-purple-400" />
                <span>Generated Production FFmpeg Script</span>
              </h3>
              <div className="flex items-center space-x-2">
                <button
                  type="button"
                  onClick={handleDownloadScript}
                  className="px-2.5 py-1 bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-200 text-xs font-mono rounded flex items-center space-x-1 transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>.PS1</span>
                </button>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="px-3 py-1 bg-purple-600 hover:bg-purple-500 text-white text-xs font-medium font-mono rounded flex items-center space-x-1.5 transition-colors"
                >
                  {copiedFfmpeg ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedFfmpeg ? 'Copied CLI' : 'Copy Script'}</span>
                </button>
              </div>
            </div>

            <textarea
              aria-label="Generated FFmpeg micro-clip PowerShell script"
              readOnly
              value={generateFfmpegCommand()}
              rows={8}
              className="w-full bg-zinc-900 border border-zinc-800 rounded p-3 text-[11px] font-mono text-purple-300 focus:outline-none resize-none"
            />

            <div className="grid grid-cols-3 gap-2 text-center text-xs font-mono">
              <div className="p-2.5 rounded bg-zinc-900 border border-zinc-800">
                <span className="text-zinc-500 text-[10px] block">INPUT VIDEOS</span>
                <span className="text-white font-bold">18 Masters</span>
              </div>
              <div className="p-2.5 rounded bg-zinc-900 border border-zinc-800">
                <span className="text-zinc-500 text-[10px] block">POTENTIAL SHORTS</span>
                <span className="text-purple-400 font-bold">120+ Micro-Clips</span>
              </div>
              <div className="p-2.5 rounded bg-zinc-900 border border-zinc-800">
                <span className="text-zinc-500 text-[10px] block">COST TO GENERATE</span>
                <span className="text-emerald-400 font-bold">$0 AUD</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Public Build Documentary Series */}
      <div className="p-5 rounded-lg bg-zinc-950 border border-zinc-800 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
          <div>
            <h3 className="text-sm font-mono font-bold text-white uppercase tracking-wider flex items-center space-x-2">
              <Radio className="w-4 h-4 text-emerald-400" />
              <span>Public Build Series: &ldquo;They Took the Equipment. Not the Knowledge.&rdquo;</span>
            </h3>
            <p className="text-xs text-zinc-400 mt-0.5">
              Update episode production status below as you script, film, and release each installment.
            </p>
          </div>
          <span className="text-[11px] font-mono text-zinc-500">Documentary Tracker</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {PUBLIC_BUILD_EPISODES.map((ep) => {
            const currentStatus = episodeStatuses[ep.episodeNumber] || ep.status;
            return (
              <div
                key={ep.episodeNumber}
                className="p-3.5 rounded bg-zinc-900/60 border border-zinc-800 text-xs space-y-2 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-mono text-emerald-400 uppercase font-bold">
                      EPISODE {ep.episodeNumber}
                    </span>
                    <select
                      aria-label={`Status for Episode ${ep.episodeNumber}`}
                      value={currentStatus}
                      onChange={(e) =>
                        setEpisodeStatuses((prev) => ({
                          ...prev,
                          [ep.episodeNumber]: e.target.value as PublicEpisode['status'],
                        }))
                      }
                      className="text-[10px] font-mono px-2 py-0.5 rounded bg-zinc-800 text-zinc-200 border border-zinc-700 focus:outline-none"
                    >
                      <option value="Concept">Concept</option>
                      <option value="Scripted">Scripted</option>
                      <option value="Ready to Film">Ready to Film</option>
                      <option value="In Progress">In Progress</option>
                    </select>
                  </div>
                  <h4 className="text-sm font-mono font-bold text-white mt-1.5 leading-snug">
                    {ep.title}
                  </h4>
                  <p className="text-[11px] text-zinc-400 mt-1 italic">
                    &ldquo;{ep.hook}&rdquo;
                  </p>
                </div>

                <div className="pt-2 border-t border-zinc-800/60 text-[10px] font-mono text-zinc-500">
                  <span className="text-zinc-400 font-semibold">Tech Shown: </span>
                  <span>{ep.techDemonstrated}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
