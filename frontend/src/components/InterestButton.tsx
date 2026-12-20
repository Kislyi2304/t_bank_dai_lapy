import { useState } from 'react';
import { Bookmark } from 'lucide-react';
import type { Pet } from '../types/models';

export interface Interests {
  ids: string[];
  toggle: (pet: Pet, save: boolean) => Promise<void>;
  open: () => void;
}

interface Props {
  pet: Pet;
  interests: Interests;
  compact?: boolean;
}

export function InterestButton({ pet, interests, compact }: Props) {
  const [pending, setPending] = useState(false);
  const saved = interests.ids.includes(pet.id);
  const action = saved ? 'Убрать из «Мне интересны»' : 'Добавить в «Мне интересны»';

  async function toggle() {
    setPending(true);
    try {
      await interests.toggle(pet, !saved);
    } finally {
      setPending(false);
    }
  }

  return (
    <button
      type="button"
      className={compact ? 'interest-icon' : 'btn btn--secondary btn--sm interest-button'}
      aria-label={`${action} — ${pet.name}`}
      title={action}
      aria-pressed={saved}
      disabled={pending}
      onClick={toggle}
    >
      <Bookmark size={19} fill={saved ? 'currentColor' : 'none'} />
      {!compact && <span>{action}</span>}
    </button>
  );
}
