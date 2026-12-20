import { InterestButton, type Interests } from './InterestButton';
import { api, errorMessage } from '../services/api';
import { useEffect, useMemo, useState } from 'react';
import { Bookmark, Heart, Images, MapPin, Plus, Search, ShieldCheck } from 'lucide-react';
import type { Pet, PetSpecies } from '../types/models';
import { formatAge, STATUS_LABEL } from '../utils/format';
import { CustomSelect } from './CustomSelect';
import { Money } from './Money';

interface PetCatalogProps {
  interests: Interests;
  pets: Pet[];
  isAdmin: boolean;
  onSelectPet: (pet: Pet) => void;
  onDonatePet: (pet: Pet) => void;
  onOpenAddPet: () => void;
}

type AgeFilter = 'all' | 'baby' | 'young' | 'adult';

const AGE_OPTIONS = [
  { value: 'all', label: 'Любой возраст' },
  { value: 'baby', label: 'До 1 года' },
  { value: 'young', label: 'От 1 до 3 лет' },
  { value: 'adult', label: 'Старше 3 лет' },
];

export function PetCatalog({
  interests,
  pets,
  isAdmin,
  onSelectPet,
  onDonatePet,
  onOpenAddPet,
}: PetCatalogProps) {
  const [species, setSpecies] = useState<'all' | PetSpecies>('all');
  const [city, setCity] = useState<string>('all');
  const [age, setAge] = useState<AgeFilter>('all');
  const [query, setQuery] = useState<string>('');

  const [matches, setMatches] = useState<Pet[] | null>(null);
  const [filterError, setFilterError] = useState('');

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams();
    if (city !== 'all') params.set('city', city);
    if (age === 'baby') params.set('maxAge', '0');
    if (age === 'young') {
      params.set('minAge', '1');
      params.set('maxAge', '3');
    }
    if (age === 'adult') params.set('minAge', '3');
    setFilterError('');
    setMatches(null);
    if (params.size) {
      api.listPets(params)
        .then((result) => { if (active) setMatches(result); })
        .catch((err) => { if (active) setFilterError(errorMessage(err)); });
    }
    return () => { active = false; };
  }, [city, age, pets]);

  const cityOptions = useMemo(() => {
    const uniq = Array.from(new Set(pets.map((p) => p.city))).sort((a, b) =>
      a.localeCompare(b, 'ru')
    );
    return [{ value: 'all', label: 'Все города' }, ...uniq.map((c) => ({ value: c, label: c }))];
  }, [pets]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    // The API filters by whole years. Refine the three-year boundary in months.
    return (matches ?? pets).filter((pet) => {
      if (species !== 'all' && pet.species !== species) return false;
      if (city !== 'all' && pet.city !== city) return false;
      if (age === 'baby' && pet.ageMonths >= 12) return false;
      if (age === 'young' && (pet.ageMonths < 12 || pet.ageMonths > 36)) return false;
      if (age === 'adult' && pet.ageMonths <= 36) return false;
      if (q) {
        const hay = `${pet.name} ${pet.breed} ${pet.shelter} ${pet.city} ${pet.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [matches, pets, species, city, age, query]);

  const resetFilters = () => {
    setSpecies('all');
    setCity('all');
    setAge('all');
    setQuery('');
  };

  return (
    <section className="section section--compact page-enter">
      <div className="container">
        <div className="section-header">
          <div>
            <h1 className="section-title">Каталог питомцев</h1>
            <p className="section-subtitle">
              Каждое животное находится под опекой проверенного приюта. Откройте карточку, чтобы
              узнать характер, статус прививок и оставить заявку «Забрать в семью».
            </p>
          </div>
          <div className="interest-actions">
            <button type="button" className="btn btn--secondary" onClick={interests.open}>
              <Bookmark size={18} />
              Мне интересны ({interests.ids.length})
            </button>
            {isAdmin && (
              <button type="button" className="btn btn--primary" onClick={onOpenAddPet}>
                <Plus size={18} />
                <span>Добавить питомца</span>
              </button>
            )}
          </div>
        </div>

        <div className="filter-bar" role="search" aria-label="Фильтры каталога питомцев">
          <div className="species-tabs" role="tablist" aria-label="Вид животного">
            {([
              ['all', 'Все'],
              ['dog', 'Собаки'],
              ['cat', 'Кошки'],
              ['other', 'Другие'],
            ] as const).map(([item, label]) => (
              <button
                key={item}
                type="button"
                role="tab"
                aria-selected={species === item}
                className={`species-tab ${species === item ? 'species-tab--active' : ''}`}
                onClick={() => setSpecies(item)}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="search-box">
            <Search size={17} className="search-box__icon" aria-hidden="true" />
            <input
              type="search"
              className="field-input"
              placeholder="Имя, порода или приют"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Поиск по каталогу"
            />
          </div>

          <div className="filter-select-wrap">
            <CustomSelect
              surface="white"
              value={city}
              options={cityOptions}
              ariaLabel="Город"
              onChange={(val) => setCity(val)}
            />
          </div>

          <div className="filter-select-wrap">
            <CustomSelect
              surface="white"
              value={age}
              options={AGE_OPTIONS}
              ariaLabel="Возраст"
              onChange={(val) => setAge(val as AgeFilter)}
            />
          </div>
        </div>

        {filterError && <p role="alert" className="form-error">{filterError} Показаны ранее загруженные данные.</p>}
        {filtered.length === 0 ? (
          <div className="empty-state">
            <h3>По таким параметрам питомцев не найдено</h3>
            <p>Попробуйте сбросить фильтры или изменить поисковый запрос.</p>
            <button type="button" className="btn btn--dark" onClick={resetFilters}>
              Сбросить фильтры
            </button>
          </div>
        ) : (
          <div className="pet-grid">
            {filtered.map((pet) => {
              const pct = Math.min(
                100,
                Math.round((pet.collectedAmount / Math.max(1, pet.goalAmount)) * 100)
              );
              return (
                <article key={pet.id} className="pet-card">
                  <InterestButton pet={pet} interests={interests} compact />
                  <div
                    className="pet-card__media"
                    onClick={() => onSelectPet(pet)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onSelectPet(pet);
                      }
                    }}
                  >
                    <img
                      src={pet.photos[0]}
                      alt={`${pet.name} — ${pet.breed}`}
                      className="pet-card__img"
                      loading="lazy"
                    />
                    <div className="pet-card__badges">
                      <span
                        className={`badge ${
                          pet.status === 'adopted'
                            ? 'badge--positive'
                            : pet.status === 'reserved'
                              ? 'badge--yellow'
                              : 'badge--white'
                        }`}
                      >
                        {STATUS_LABEL[pet.status]}
                      </span>
                      {pet.photos.length > 1 && (
                        <span className="badge badge--dark tabular">
                          <Images size={13} />
                          {pet.photos.length}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="pet-card__body">
                    <div className="pet-card__top">
                      <h2 className="pet-card__name" onClick={() => onSelectPet(pet)}>
                        {pet.name}
                      </h2>
                      <span className="pet-card__age">{formatAge(pet.ageMonths)}</span>
                    </div>

                    <div className="pet-card__shelter">
                      <MapPin size={14} />
                      <span>
                        {pet.city} · {pet.shelter}
                      </span>
                    </div>

                    <p className="pet-card__desc">{pet.description}</p>

                    <div className="pet-card__goal">
                      <div className="goal-row tabular">
                        <strong>
                          Собрано <Money amount={pet.collectedAmount} />
                        </strong>
                        <span>
                          из <Money amount={pet.goalAmount} />
                        </span>
                      </div>
                      <div className="progress-track">
                        <div
                          className={`progress-fill ${pct >= 100 ? 'progress-fill--positive' : ''}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      {pet.hasInterest && (
                        <div
                          style={{
                            marginTop: 8,
                            fontSize: 12,
                            color: 'var(--t-ink-muted)',
                            display: 'flex',
                            alignItems: 'center',
                            gap: 5,
                          }}
                        >
                          <ShieldCheck size={14} />
                          <span>Есть желающие забрать в семью</span>
                        </div>
                      )}
                    </div>

                    <div className="pet-card__actions">
                      <button
                        type="button"
                        className="btn btn--dark btn--sm"
                        onClick={() => onSelectPet(pet)}
                      >
                        Забрать в семью
                      </button>
                      <button
                        type="button"
                        className="btn btn--primary btn--sm"
                        onClick={() => onDonatePet(pet)}
                        aria-label={`Помочь питомцу ${pet.name}`}
                      >
                        <Heart size={15} />
                        <span>Помочь</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
