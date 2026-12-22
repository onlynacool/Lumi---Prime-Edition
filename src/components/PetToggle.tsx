import { Moon, Sparkles } from 'lucide-react';

type Props = {
  enabled: boolean | null;
  playing: boolean;
  onToggle: () => void;
};

export default function PetToggle({ enabled, playing, onToggle }: Props) {
  const pose = !enabled ? 'sleep' : playing ? 'dance' : 'walk';
  const Accent = enabled ? Sparkles : Moon;
  return (
    <button
      role="switch"
      aria-checked={!!enabled}
      aria-label="Lumi Pet"
      aria-describedby="pet-description"
      disabled={enabled === null}
      onClick={onToggle}
      onKeyDown={event => { if (event.code === 'Space') event.stopPropagation(); }}
      className="pet-toggle group ml-3 flex items-center gap-3 rounded-2xl border py-2 pl-2 pr-4 text-left transition-all duration-300 focus-visible:outline-cyan-300 active:scale-[0.98] xl:ml-6"
    >
      <span aria-hidden="true" className="relative h-12 w-12">
        <span className={`pet-preview pet-${pose}`} />
        <Accent size={12} className="absolute right-0 top-0 transition-transform group-hover:-translate-y-1 group-hover:rotate-12" />
      </span>
      <span className="w-36">
        <span className="block text-sm font-bold text-white">Lumi Pet</span>
        <span id="pet-description" className="block text-xs text-zinc-300">
          {enabled === null ? 'Loading...' : enabled ? 'Roaming your desktop' : 'Enable desktop roaming'}
        </span>
      </span>
      <span aria-hidden="true" className="pet-track relative ml-1 h-6 w-14 rounded-full">
        <span className={`absolute top-1 text-[10px] font-bold leading-4 ${enabled ? 'left-2' : 'right-1.5'}`}>
          {enabled ? 'ON' : 'OFF'}
        </span>
        <span className={`absolute left-1 top-1 h-4 w-4 rounded-full bg-current transition-transform duration-300 ${enabled ? 'translate-x-8' : ''}`} />
      </span>
    </button>
  );
}
