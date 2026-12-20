import { useEffect, useLayoutEffect, useState } from 'react';
import { ImagePlus, Trash2, X } from 'lucide-react';
import type { NewPetInput, Pet, PetGender, PetSpecies } from '../types/models';
import { BynIcon } from './Money';

interface PetFormModalProps {
  open: boolean;
  editingPet?: Pet | null;
  defaultShelter?: string;
  onClose: () => void;
  onSave: (input: NewPetInput, editId?: string) => Promise<void>;
}

const DEMO_PHOTOS: Record<PetSpecies, string[]> = {
  dog: [
    'https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&w=900&q=80',
  ],
  cat: [
    'https://images.unsplash.com/photo-1573865526739-10659fec78a5?auto=format&fit=crop&w=900&q=80',
  ],
  other: [
    'https://images.unsplash.com/photo-1585110396000-c9ffd4e4b308?auto=format&fit=crop&w=900&q=80',
  ],
};

function compressImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxW = 900;
        const scale = Math.min(1, maxW / img.width);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.8));
      };
      img.onerror = () => reject(new Error('Не удалось прочитать изображение'));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('Ошибка чтения файла'));
    reader.readAsDataURL(file);
  });
}

export function PetFormModal({
  open,
  editingPet = null,
  defaultShelter = 'Приют «Лапа помощи»',
  onClose,
  onSave,
}: PetFormModalProps) {
  const [name, setName] = useState('');
  const [species, setSpecies] = useState<PetSpecies>('dog');
  const [breed, setBreed] = useState('');
  const [ageMonths, setAgeMonths] = useState('12');
  const [gender, setGender] = useState<PetGender>('male');
  const [city, setCity] = useState('Минск');
  const [shelter, setShelter] = useState(defaultShelter);
  const [shelterPhone, setShelterPhone] = useState('+375 (29) 612-18-90');
  const [description, setDescription] = useState('');
  const [traits, setTraits] = useState('Дружелюбный, Ласковый');
  const [hasInterest, setHasInterest] = useState(false);
  const [vaccinated, setVaccinated] = useState(true);
  const [sterilized, setSterilized] = useState(false);
  const [goalAmount, setGoalAmount] = useState('400');
  const [photos, setPhotos] = useState<string[]>([]);
  const [photoUrlInput, setPhotoUrlInput] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useLayoutEffect(() => {
    if (!open) return;
    setHasInterest(editingPet?.hasInterest ?? false);
    if (editingPet) {
      setName(editingPet.name);
      setSpecies(editingPet.species);
      setBreed(editingPet.breed);
      setAgeMonths(String(editingPet.ageMonths));
      setGender(editingPet.gender);
      setCity(editingPet.city);
      setShelter(editingPet.shelter);
      setShelterPhone(editingPet.shelterPhone);
      setDescription(editingPet.description);
      setTraits(editingPet.character.join(', '));
      setVaccinated(editingPet.vaccinated);
      setSterilized(editingPet.sterilized);
      setGoalAmount(String(editingPet.goalAmount));
      setPhotos(editingPet.photos);
    } else {
      setName('');
      setSpecies('dog');
      setBreed('');
      setAgeMonths('12');
      setGender('male');
      setCity('Минск');
      setShelter(defaultShelter);
      setShelterPhone('+375 (29) 612-18-90');
      setDescription('');
      setTraits('Дружелюбный, Ласковый');
      setVaccinated(true);
      setSterilized(false);
      setGoalAmount('400');
      setPhotos([]);
    }
    setPhotoUrlInput('');
    setError('');
  }, [open, editingPet, defaultShelter]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleAddPhotoUrl = () => {
    const clean = photoUrlInput.trim();
    if (!clean) return;
    if (!/^https?:\/\/|^data:image\//i.test(clean)) {
      setError('Ссылка на фото должна начинаться с https:// или http://');
      return;
    }
    setError('');
    setPhotos((prev) => [...prev, clean]);
    setPhotoUrlInput('');
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    try {
      const converted = await Promise.all(files.slice(0, 4).map(compressImageFile));
      setPhotos((prev) => [...prev, ...converted]);
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось загрузить фото');
    }
    e.target.value = '';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !shelter.trim() || !description.trim()) {
      setError('Заполните имя питомца, название приюта и короткое описание.');
      return;
    }
    if (photos.length > 8 || photos.some((photo) => photo.length > 2_000_000)) {
      setError('Добавьте до восьми фото. Если снимок слишком большой, уменьшите его размер.');
      return;
    }
    const finalPhotos = photos.length > 0 ? photos : DEMO_PHOTOS[species];
    const parsedAge = Math.max(1, Number(ageMonths) || 12);
    const parsedGoal = Math.max(20, Number(goalAmount) || 350);
    const character = traits
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    setError('');
    setSaving(true);
    try {
      await onSave(
        {
          name: name.trim(),
          species,
          breed: breed.trim() || (species === 'dog' ? 'Метис' : species === 'cat' ? 'Домашняя' : 'Питомец'),
          ageMonths: parsedAge,
          gender,
          city: city.trim() || 'Минск',
          shelter: shelter.trim(),
          shelterPhone: shelterPhone.trim() || '+375 (29) 000-00-00',
          description: description.trim(),
          character: character.length ? character : ['Ищет друга'],
          hasInterest: editingPet?.hasInterest === hasInterest ? undefined : hasInterest,
          vaccinated,
          sterilized,
          photos: finalPhotos,
          goalAmount: parsedGoal,
        },
        editingPet?.id
      );
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось сохранить карточку');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pet-form-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal">
        <div className="modal__header">
          <div>
            <h2 id="pet-form-title" className="modal__title">
              {editingPet ? `Редактировать: ${editingPet.name}` : 'Добавить питомца в каталог'}
            </h2>
            <p style={{ margin: '6px 0 0', fontSize: 14, color: 'var(--t-ink-muted)' }}>
              Карточка сразу появится в каталоге и сохранится в хранилище
            </p>
          </div>
          <button type="button" className="modal__close" onClick={onClose} aria-label="Закрыть">
            <X size={20} />
          </button>
        </div>

        <form className="form-grid" onSubmit={handleSubmit}>
          {error && <div className="form-error">{error}</div>}

          <div className="form-row-2">
            <div className="form-field">
              <label htmlFor="pf-name">Кличка *</label>
              <input
                id="pf-name"
                type="text"
                className="field-input field-input--gray"
                placeholder="Например, Арчи"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="form-field">
              <label>Вид животного</label>
              <div className="species-tabs" style={{ width: '100%', background: 'var(--t-gray-light)' }}>
                {([
                  ['dog', 'Собака'],
                  ['cat', 'Кошка'],
                  ['other', 'Другие'],
                ] as const).map(([val, label]) => (
                  <button
                    key={val}
                    type="button"
                    className={`species-tab ${species === val ? 'species-tab--active' : ''}`}
                    style={{ flex: 1 }}
                    onClick={() => setSpecies(val)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="form-row-2">
            <div className="form-field">
              <label htmlFor="pf-breed">Порода / окрас</label>
              <input
                id="pf-breed"
                type="text"
                className="field-input field-input--gray"
                placeholder="Например, Метис корги"
                value={breed}
                onChange={(e) => setBreed(e.target.value)}
              />
            </div>

            <div className="form-row-2">
              <div className="form-field">
                <label htmlFor="pf-age">Возраст (мес.)</label>
                <input
                  id="pf-age"
                  type="number"
                  min={1}
                  max={240}
                  className="field-input field-input--gray tabular"
                  value={ageMonths}
                  onChange={(e) => setAgeMonths(e.target.value)}
                />
              </div>
              <div className="form-field">
                <label>Пол</label>
                <div className="species-tabs" style={{ width: '100%' }}>
                  {([
                    ['male', 'Мальчик'],
                    ['female', 'Девочка'],
                  ] as const).map(([val, label]) => (
                    <button
                      key={val}
                      type="button"
                      className={`species-tab ${gender === val ? 'species-tab--active' : ''}`}
                      style={{ flex: 1, padding: '8px 10px' }}
                      onClick={() => setGender(val)}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="form-row-2">
            <div className="form-field">
              <label htmlFor="pf-city">Город</label>
              <input
                id="pf-city"
                type="text"
                className="field-input field-input--gray"
                placeholder="Минск"
                value={city}
                onChange={(e) => setCity(e.target.value)}
              />
            </div>
            <div className="form-field">
              <label htmlFor="pf-shelter">Приют или куратор *</label>
              <input
                id="pf-shelter"
                type="text"
                className="field-input field-input--gray"
                placeholder="Приют «Лапа помощи»"
                value={shelter}
                onChange={(e) => setShelter(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-row-2">
            <div className="form-field">
              <label htmlFor="pf-phone">Телефон приюта</label>
              <input
                id="pf-phone"
                type="text"
                className="field-input field-input--gray"
                value={shelterPhone}
                onChange={(e) => setShelterPhone(e.target.value)}
              />
            </div>
            <div className="form-field">
              <label htmlFor="pf-goal">
                Цель сбора на корм и лечение, <BynIcon />
              </label>
              <input
                id="pf-goal"
                type="number"
                min={10}
                step={1}
                className="field-input field-input--gray tabular"
                value={goalAmount}
                onChange={(e) => setGoalAmount(e.target.value)}
              />
            </div>
          </div>

          <div className="form-field">
            <label htmlFor="pf-desc">История и характер *</label>
            <textarea
              id="pf-desc"
              maxLength={2000}
              rows={3}
              className="field-textarea field-textarea--gray"
              placeholder="Расскажите о привычках питомца, как он ладит с людьми и что ему нужно сейчас"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />
          </div>

          <div className="form-row-2">
            <div className="form-field">
              <label htmlFor="pf-traits">Черты характера (через запятую)</label>
              <input
                id="pf-traits"
                type="text"
                className="field-input field-input--gray"
                value={traits}
                onChange={(e) => setTraits(e.target.value)}
              />
            </div>

            <div className="form-field">
              <label>Здоровье</label>
              <div className="checkbox-row" style={{ paddingTop: 8 }}>
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={vaccinated}
                    onChange={(e) => setVaccinated(e.target.checked)}
                  />
                  <span>Привит</span>
                </label>
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={sterilized}
                    onChange={(e) => setSterilized(e.target.checked)}
                  />
                  <span>Стерилизован</span>
                </label>
              </div>
            </div>
          </div>

          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={hasInterest}
              onChange={(e) => setHasInterest(e.target.checked)}
            />
            Есть желающие забрать в семью
          </label>

          <div className="form-field">
            <label>Фотографии (галерея)</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              <input
                type="url"
                className="field-input field-input--gray"
                style={{ flex: 1, minWidth: 220 }}
                placeholder="Вставьте URL фото https://..."
                value={photoUrlInput}
                onChange={(e) => setPhotoUrlInput(e.target.value)}
              />
              <button type="button" className="btn btn--secondary btn--sm" onClick={handleAddPhotoUrl}>
                Добавить URL
              </button>
              <label className="btn btn--outline btn--sm" style={{ cursor: 'pointer' }}>
                <ImagePlus size={16} />
                <span>Загрузить с диска</span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  style={{ display: 'none' }}
                  onChange={handleFileChange}
                />
              </label>
            </div>
            <p className="form-hint">
              Если фото не добавлять, подставим качественный снимок по виду питомца.
            </p>

            {photos.length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 12 }}>
                {photos.map((src, idx) => (
                  <div
                    key={`${src.slice(0, 32)}-${idx}`}
                    style={{ position: 'relative', width: 84, height: 64, borderRadius: 10, overflow: 'hidden' }}
                  >
                    <img src={src} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    <button
                      type="button"
                      onClick={() => setPhotos((prev) => prev.filter((_, i) => i !== idx))}
                      aria-label="Удалить фото"
                      style={{
                        position: 'absolute',
                        top: 4,
                        right: 4,
                        width: 24,
                        height: 24,
                        borderRadius: '50%',
                        border: 'none',
                        background: 'rgba(28,28,30,0.8)',
                        color: '#fff',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                      }}
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 6 }}>
            <button type="button" className="btn btn--secondary" onClick={onClose}>
              Отмена
            </button>
            <button type="submit" className="btn btn--primary" disabled={saving}>
              {saving ? 'Сохраняем...' : editingPet ? 'Сохранить изменения' : 'Опубликовать питомца'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
