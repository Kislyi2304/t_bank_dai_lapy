import { InterestButton, type Interests } from '../components/InterestButton';
import { useEffect, useState } from 'react';
import { ArrowLeft, Check, Clock, Heart, MapPin, Phone } from 'lucide-react';
import { Money } from '../components/Money';
import type { NewAdoptionInput, Pet } from '../types/models';
import { formatAge, SPECIES_LABEL, STATUS_LABEL } from '../utils/format';

interface PetDetailPageProps {
  interests: Interests;
  pet: Pet | null;
  onNavigate: (to: string) => void;
  onSubmitAdoption: (input: NewAdoptionInput) => Promise<void>;
}

export function PetDetailPage({ interests, pet, onNavigate, onSubmitAdoption }: PetDetailPageProps) {
  const [activePhoto, setActivePhoto] = useState(0);
  const [showAdoptForm, setShowAdoptForm] = useState(false);
  const [applicantName, setApplicantName] = useState('');
  const [contact, setContact] = useState('');
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setActivePhoto(0);
    setShowAdoptForm(false);
    setSubmitted(false);
    setError('');
    setApplicantName('');
    setContact('');
    setComment('');
  }, [pet?.id]);

  if (!pet) {
    return (
      <section className="section page-enter">
        <div className="container">
          <div className="empty-state">
            <h3>Питомец не найден</h3>
            <p>Возможно, карточка была удалена или адрес введён неверно.</p>
            <button type="button" className="btn btn--primary" onClick={() => onNavigate('/pets')}>
              Вернуться в каталог
            </button>
          </div>
        </div>
      </section>
    );
  }

  const pct = Math.min(100, Math.round((pet.collectedAmount / Math.max(1, pet.goalAmount)) * 100));

  const handleAdopt = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!applicantName.trim() || !contact.trim()) {
      setError('Укажите имя и контакт (телефон или Telegram), чтобы приют мог связаться.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      await onSubmitAdoption({
        petId: pet.id,
        petName: pet.name,
        applicantName,
        contact,
        comment,
      });
      setSubmitted(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось отправить заявку');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="section section--compact page-enter">
      <div className="container">
        <button type="button" className="breadcrumb" onClick={() => onNavigate('/pets')}>
          <ArrowLeft size={16} />
          <span>Вернуться в каталог питомцев</span>
        </button>

        <div className="pet-page-grid">
          <div>
            <img
              src={pet.photos[activePhoto] || pet.photos[0]}
              alt={pet.name}
              className="gallery__main"
            />
            {pet.photos.length > 1 && (
              <div className="gallery__thumbs" role="group" aria-label="Фотографии питомца">
                {pet.photos.map((url, idx) => (
                  <button
                    key={`${url}-${idx}`}
                    type="button"
                    className={`gallery__thumb ${idx === activePhoto ? 'gallery__thumb--active' : ''}`}
                    onClick={() => setActivePhoto(idx)}
                    aria-label={`Фото ${idx + 1}`}
                  >
                    <img src={url} alt="" />
                  </button>
                ))}
              </div>
            )}

            <div className="facts-grid">
              <div>
                <div className="fact__label">Вид и порода</div>
                <div className="fact__val">
                  {SPECIES_LABEL[pet.species]}, {pet.breed}
                </div>
              </div>
              <div>
                <div className="fact__label">Пол и возраст</div>
                <div className="fact__val">
                  {pet.gender === 'male' ? 'Мальчик' : pet.gender === 'female' ? 'Девочка' : 'Пол не указан'} · {formatAge(pet.ageMonths)}
                </div>
              </div>
              <div>
                <div className="fact__label">Статус</div>
                <div className="fact__val">{STATUS_LABEL[pet.status]}</div>
              </div>
              <div>
                <div className="fact__label">Контакт приюта</div>
                <div className="fact__val">
                  <Phone size={12} style={{ display: 'inline', marginRight: 4 }} />
                  {pet.shelterPhone}
                </div>
              </div>
            </div>
          </div>

          <div className="panel">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
              <div>
                <h1 className="section-title" style={{ margin: 0 }}>
                  {pet.name}
                </h1>
                <p style={{ margin: '6px 0 0', fontSize: 15, color: 'var(--t-ink-muted)' }}>
                  <MapPin size={14} style={{ display: 'inline', verticalAlign: '-2px', marginRight: 4 }} />
                  {pet.city} · {pet.shelter}
                </p>
              </div>
              <span
                className={`badge ${
                  pet.status === 'adopted'
                    ? 'badge--positive'
                    : pet.status === 'reserved'
                      ? 'badge--yellow'
                      : 'badge--dark'
                }`}
              >
                {STATUS_LABEL[pet.status]}
              </span>
            </div>

            <p style={{ margin: '18px 0 0', fontSize: 16, lineHeight: 1.6, color: 'var(--t-ink)' }}>
              {pet.description}
            </p>

            <div className="interest-actions">
              <InterestButton pet={pet} interests={interests} />
              {interests.ids.includes(pet.id) && (
                <button type="button" className="btn btn--ghost btn--sm" onClick={interests.open}>
                  Открыть список
                </button>
              )}
            </div>

            {/* Clearly separated Health & Care section */}
            <div className="pet-info-block">
              <p className="pet-info-block__label">Здоровье и уход</p>
              <div className="health-grid">
                <div className="health-pill">
                  <span
                    className={`health-pill__icon ${pet.vaccinated ? 'health-pill__icon--yes' : 'health-pill__icon--pending'}`}
                    aria-hidden="true"
                  >
                    {pet.vaccinated ? <Check size={14} /> : <Clock size={14} />}
                  </span>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 14 }}>Прививки</div>
                    <div style={{ fontSize: 12, color: 'var(--t-ink-muted)' }}>
                      {pet.vaccinated ? 'Сделаны по возрасту' : 'По графику приюта'}
                    </div>
                  </div>
                </div>

                <div className="health-pill">
                  <span
                    className={`health-pill__icon ${pet.sterilized ? 'health-pill__icon--yes' : 'health-pill__icon--pending'}`}
                    aria-hidden="true"
                  >
                    {pet.sterilized ? <Check size={14} /> : <Clock size={14} />}
                  </span>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 14 }}>Стерилизация</div>
                    <div style={{ fontSize: 12, color: 'var(--t-ink-muted)' }}>
                      {pet.sterilized ? 'Проведена' : 'По возрасту позже'}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Clearly separated Character section (consistent neutral tags) */}
            <div className="pet-info-block">
              <p className="pet-info-block__label">Характер</p>
              <div className="tag-row">
                {pet.character.map((trait) => (
                  <span key={trait} className="tag">
                    {trait}
                  </span>
                ))}
              </div>
            </div>

            {/* Pet fundraising goal */}
            <div className="pet-info-block">
              <div
                style={{
                  padding: 16,
                  borderRadius: 16,
                  background: 'var(--t-surface)',
                  border: '1px solid var(--t-border)',
                }}
              >
                <div className="goal-row tabular">
                  <strong>
                    Адресный сбор: <Money amount={pet.collectedAmount} />
                  </strong>
                  <span>
                    цель <Money amount={pet.goalAmount} /> ({pct}%)
                  </span>
                </div>
                <div className="progress-track">
                  <div
                    className={`progress-fill ${pct >= 100 ? 'progress-fill--positive' : ''}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <div style={{ marginTop: 10, fontSize: 13, color: 'var(--t-ink-muted)' }}>
                  {pet.hasInterest && <div>Есть желающие забрать в семью</div>}
                  Всего заявок на знакомство: <strong className="tabular">{pet.interestCount}</strong>
                </div>
              </div>
            </div>

            <div style={{ marginTop: 22 }}>
              {submitted ? (
                <div
                  style={{
                    padding: 18,
                    background: 'var(--t-positive-bg)',
                    color: 'var(--t-positive-ink)',
                    borderRadius: 16,
                  }}
                >
                  <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 6 }}>
                    <Check size={17} style={{ display: 'inline', verticalAlign: '-3px', marginRight: 6 }} />
                    Заявка на знакомство сохранена
                  </div>
                  <p style={{ margin: 0, fontSize: 14 }}>
                    Заявка появилась в общем демо-кабинете приюта.
                  </p>
                </div>
              ) : showAdoptForm ? (
                <form className="form-grid" onSubmit={handleAdopt}>
                  <p className="panel__desc">Это демо. Заявки видны всем участникам. Укажите вымышленные имя и контакт.</p>
                  {error && <div className="form-error">{error}</div>}
                  <div className="form-field">
                    <label htmlFor="adopt-name">Ваше имя</label>
                    <input
                      id="adopt-name"
                      type="text"
                      className="field-input field-input--gray"
                      placeholder="Например, Екатерина"
                      value={applicantName}
                      onChange={(e) => setApplicantName(e.target.value)}
                      required
                    />
                  </div>
                  <div className="form-field">
                    <label htmlFor="adopt-contact">Телефон или Telegram</label>
                    <input
                      id="adopt-contact"
                      type="text"
                      className="field-input field-input--gray"
                      placeholder="+375 (29) 123-45-67 или @username"
                      value={contact}
                      onChange={(e) => setContact(e.target.value)}
                      required
                    />
                  </div>
                  <div className="form-field">
                    <label htmlFor="adopt-comment">Коротко о себе (необязательно)</label>
                    <textarea
                      id="adopt-comment"
                      rows={3}
                      className="field-textarea field-textarea--gray"
                      placeholder="Когда удобно приехать познакомиться?"
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                    />
                  </div>
                  <div style={{ display: 'flex', gap: 10 }}>
                    <button
                      type="submit"
                      className="btn btn--primary"
                      style={{ flex: 1 }}
                      disabled={submitting}
                    >
                      {submitting ? 'Отправляем...' : 'Подтвердить заявку'}
                    </button>
                    <button
                      type="button"
                      className="btn btn--secondary"
                      onClick={() => setShowAdoptForm(false)}
                    >
                      Отмена
                    </button>
                  </div>
                </form>
              ) : (
                <div style={{ display: 'grid', gap: 10 }}>
                  <button
                    type="button"
                    className="btn btn--primary btn--lg btn--full"
                    onClick={() => setShowAdoptForm(true)}
                  >
                    Забрать в семью
                  </button>
                  <button
                    type="button"
                    className="btn btn--dark btn--lg btn--full"
                    onClick={() => onNavigate(`/donate?amount=20&petId=${pet.id}`)}
                  >
                    <Heart size={18} />
                    <span>Помочь {pet.name} рублём</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
