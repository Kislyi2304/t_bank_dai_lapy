import { errorMessage } from '../services/api';
import { useState } from 'react';
import {
  CheckCircle2,
  LogOut,
  Pencil,
  Plus,
  ReceiptText,
  RotateCcw,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { CustomSelect } from '../components/CustomSelect';
import { BynIcon, Money } from '../components/Money';
import type {
  AdoptionRequest,
  NewExpenseInput,
  Pet,
  PetStatus,
  VolunteerUser,
} from '../types/models';
import { formatAge, formatRelativeDate } from '../utils/format';

interface AdminPageProps {
  user: VolunteerUser | null;
  pets: Pet[];
  adoptions: AdoptionRequest[];
  onLogin: (user: VolunteerUser) => void;
  onLogout: () => void;
  onOpenAddPet: () => void;
  onEditPet: (pet: Pet) => void;
  onDeletePet: (id: string) => Promise<void>;
  onUpdatePetStatus: (id: string, status: PetStatus) => Promise<void>;
  onUpdateAdoptionStatus: (id: string, status: AdoptionRequest['status']) => Promise<void>;
  onAddExpense: (input: NewExpenseInput) => Promise<void>;
  onRefresh: () => void;
}

type AdminTab = 'pets' | 'adoptions' | 'expense';

const PET_STATUS_OPTIONS = [
  { value: 'looking', label: 'Ищет дом' },
  { value: 'reserved', label: 'На знакомстве' },
  { value: 'adopted', label: 'Дома' },
];

const ADOPTION_STATUS_OPTIONS = [
  { value: 'new', label: 'Новая' },
  { value: 'contacted', label: 'Связались' },
  { value: 'approved', label: 'Одобрено (бронь)' },
];

const EXPENSE_CATEGORY_OPTIONS = [
  { value: 'food', label: 'Корм и питание' },
  { value: 'vet', label: 'Ветеринария и лечение' },
  { value: 'shelter', label: 'Вольеры и содержание' },
];

export function AdminPage({
  user,
  pets,
  adoptions,
  onLogin,
  onLogout,
  onOpenAddPet,
  onEditPet,
  onDeletePet,
  onUpdatePetStatus,
  onUpdateAdoptionStatus,
  onAddExpense,
  onRefresh,
}: AdminPageProps) {
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [authName, setAuthName] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authShelter, setAuthShelter] = useState('Приют «Лапа помощи»');
  const [authPassword, setAuthPassword] = useState('');
  const [authError, setAuthError] = useState('');

  const [tab, setTab] = useState<AdminTab>('pets');

  const [actionError, setActionError] = useState('');
  async function runAction(action: Promise<void>) {
    setActionError('');
    try {
      await action;
    } catch (error) {
      setActionError(errorMessage(error));
    }
  }

  // New expense form
  const [expTitle, setExpTitle] = useState('');
  const [expCategory, setExpCategory] = useState<'food' | 'vet' | 'shelter'>('food');
  const [expAmount, setExpAmount] = useState('150');
  const [expNote, setExpNote] = useState('');
  const [expSaving, setExpSaving] = useState(false);

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!authEmail.trim() || authPassword.trim().length < 4) {
      setAuthError('Укажите email и пароль (минимум 4 символа).');
      return;
    }
    if (authMode === 'register' && !authName.trim()) {
      setAuthError('Укажите имя волонтёра.');
      return;
    }
    setAuthError('');
    onLogin({
      id: `vol-${Date.now()}`,
      name: authName.trim() || authEmail.split('@')[0],
      email: authEmail.trim(),
      shelter: authShelter.trim() || 'Приют «Лапа помощи»',
      role: 'admin',
    });
  };

  const handleDemoLogin = () => {
    onLogin({
      id: 'vol-demo',
      name: 'Алина Соколова',
      email: 'alina@lapapomoshi.by',
      shelter: 'Приют «Лапа помощи»',
      role: 'admin',
    });
  };

  const handleExpenseSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const sum = Number(expAmount);
    if (!expTitle.trim() || !Number.isFinite(sum) || sum < 1) return;
    setExpSaving(true);
    try {
      await onAddExpense({
        title: expTitle,
        category: expCategory,
        amount: Math.round(sum),
        shelter: user?.shelter || 'Приют «Лапа помощи»',
        note: expNote,
      });
      setExpTitle('');
      setExpAmount('150');
      setExpNote('');
    } finally {
      setExpSaving(false);
    }
  };

  if (!user) {
    return (
      <section className="section section--compact page-enter">
        <div className="container">
          <div className="panel auth-card">
            <h1 className="section-title" style={{ fontSize: 26, marginBottom: 8 }}>
              {authMode === 'login' ? 'Вход для приютов' : 'Регистрация волонтёра'}
            </h1>
            <p className="panel__desc">
              Демо-вход открывает общий кабинет без проверки пароля. Используйте вымышленные данные.
            </p>

            <div className="species-tabs" style={{ width: '100%', marginBottom: 18 }}>
              <button
                type="button"
                className={`species-tab ${authMode === 'login' ? 'species-tab--active' : ''}`}
                style={{ flex: 1 }}
                onClick={() => {
                  setAuthMode('login');
                  setAuthError('');
                }}
              >
                Вход
              </button>
              <button
                type="button"
                className={`species-tab ${authMode === 'register' ? 'species-tab--active' : ''}`}
                style={{ flex: 1 }}
                onClick={() => {
                  setAuthMode('register');
                  setAuthError('');
                }}
              >
                Регистрация
              </button>
            </div>

            <form className="form-grid" onSubmit={handleAuthSubmit}>
              {authError && <div className="form-error">{authError}</div>}

              {authMode === 'register' && (
                <>
                  <div className="form-field">
                    <label htmlFor="auth-name">Имя и фамилия</label>
                    <input
                      id="auth-name"
                      type="text"
                      className="field-input field-input--gray"
                      placeholder="Например, Алина Соколова"
                      value={authName}
                      onChange={(e) => setAuthName(e.target.value)}
                      required
                    />
                  </div>
                  <div className="form-field">
                    <label htmlFor="auth-shelter">Название приюта</label>
                    <input
                      id="auth-shelter"
                      type="text"
                      className="field-input field-input--gray"
                      value={authShelter}
                      onChange={(e) => setAuthShelter(e.target.value)}
                    />
                  </div>
                </>
              )}

              <div className="form-field">
                <label htmlFor="auth-email">Email</label>
                <input
                  id="auth-email"
                  type="email"
                  className="field-input field-input--gray"
                  placeholder="volunteer@shelter.by"
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  required
                />
              </div>

              <div className="form-field">
                <label htmlFor="auth-pass">Пароль</label>
                <input
                  id="auth-pass"
                  type="password"
                  className="field-input field-input--gray"
                  placeholder="Минимум 4 символа"
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  required
                />
              </div>

              <button type="submit" className="btn btn--primary btn--lg btn--full">
                {authMode === 'login' ? 'Войти в кабинет' : 'Создать кабинет волонтёра'}
              </button>
            </form>

            <div style={{ marginTop: 16, paddingTop: 16, borderTop: '1px solid var(--t-border)' }}>
              <button type="button" className="btn btn--dark btn--full" onClick={handleDemoLogin}>
                <ShieldCheck size={17} />
                <span>Быстрый демо-вход (приют «Лапа помощи»)</span>
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="section section--compact page-enter">
      <div className="container">
        <div className="section-header">
          <div>
            <h1 className="section-title">Кабинет приюта</h1>
            <p className="section-subtitle">
              {user.name} · {user.shelter}
            </p>
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button type="button" className="btn btn--primary" onClick={() => { setTab('pets'); onOpenAddPet(); }}>
              <Plus size={18} />
              <span>Добавить питомца</span>
            </button>
            <button type="button" className="btn btn--secondary" onClick={onLogout}>
              <LogOut size={16} />
              <span>Выйти</span>
            </button>
          </div>
        </div>

        <div className="panel">
          <div className="admin-tabs">
            <button
              type="button"
              className={`btn btn--sm ${tab === 'pets' ? 'btn--primary' : 'btn--secondary'}`}
              onClick={() => setTab('pets')}
            >
              Питомцы ({pets.length})
            </button>
            <button
              type="button"
              className={`btn btn--sm ${tab === 'adoptions' ? 'btn--primary' : 'btn--secondary'}`}
              onClick={() => setTab('adoptions')}
            >
              Заявки «Забрать в семью» ({adoptions.length})
            </button>
            <button
              type="button"
              className={`btn btn--sm ${tab === 'expense' ? 'btn--primary' : 'btn--secondary'}`}
              onClick={() => setTab('expense')}
            >
              <ReceiptText size={15} />
              <span>Добавить чек в отчёт</span>
            </button>
          </div>

          {actionError && <p role="alert" className="form-error">{actionError}</p>}
          {tab === 'pets' && (
            <div className="admin-list">
              {pets.map((pet) => (
                <div key={pet.id} className="admin-row">
                  <div className="admin-row__left">
                    <img src={pet.photos[0]} alt={pet.name} className="admin-row__thumb" />
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontWeight: 700, fontSize: 16 }}>
                        {pet.name} · {formatAge(pet.ageMonths)}
                      </div>
                      <div style={{ fontSize: 13, color: 'var(--t-ink-muted)' }}>
                        {pet.city} · {pet.shelter} · Собрано <Money amount={pet.collectedAmount} />{' '}
                        из <Money amount={pet.goalAmount} />
                      </div>
                    </div>
                  </div>

                  <div className="admin-row__actions">
                    <CustomSelect
                      compact
                      surface="gray"
                      value={pet.status}
                      options={PET_STATUS_OPTIONS}
                      ariaLabel={`Статус для ${pet.name}`}
                      onChange={(val) => runAction(onUpdatePetStatus(pet.id, val as PetStatus))}
                    />

                    <button
                      type="button"
                      className="btn btn--secondary btn--sm"
                      onClick={() => onEditPet(pet)}
                      aria-label={`Редактировать ${pet.name}`}
                    >
                      <Pencil size={15} />
                    </button>

                    <button
                      type="button"
                      className="btn btn--danger btn--sm"
                      onClick={() => runAction(onDeletePet(pet.id))}
                      aria-label={`Удалить ${pet.name}`}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === 'adoptions' && (
            <div className="admin-list">
              {adoptions.length === 0 ? (
                <div className="empty-state">
                  <h3>Пока нет заявок</h3>
                  <p>Когда пользователь нажмёт «Забрать в семью», заявка появится здесь.</p>
                </div>
              ) : (
                adoptions.map((req) => (
                  <div key={req.id} className="admin-row">
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 16 }}>
                        Питомец: {req.petName} — {req.applicantName}
                      </div>
                      <div style={{ fontSize: 14, marginTop: 3 }}>
                        Контакт: <strong>{req.contact}</strong> · {formatRelativeDate(req.createdAt)}
                      </div>
                      {req.comment && (
                        <div style={{ fontSize: 13, color: 'var(--t-ink-muted)', marginTop: 4 }}>
                          «{req.comment}»
                        </div>
                      )}
                    </div>

                    <div className="admin-row__actions">
                      <CustomSelect
                        compact
                        surface="gray"
                        value={req.status}
                        options={ADOPTION_STATUS_OPTIONS}
                        ariaLabel={`Статус заявки от ${req.applicantName}`}
                        onChange={(val) =>
                          runAction(onUpdateAdoptionStatus(req.id, val as AdoptionRequest['status']))
                        }
                      />
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {tab === 'expense' && (
            <form className="form-grid" onSubmit={(event) => runAction(handleExpenseSubmit(event))} style={{ maxWidth: 640 }}>
              <div className="form-field">
                <label htmlFor="exp-title">На что потрачены средства *</label>
                <input
                  id="exp-title"
                  type="text"
                  className="field-input field-input--gray"
                  placeholder="Например: Закупка корма для щенков (40 кг)"
                  value={expTitle}
                  onChange={(e) => setExpTitle(e.target.value)}
                  required
                />
              </div>
              <div className="form-row-2">
                <div className="form-field">
                  <label>Категория</label>
                  <CustomSelect
                    value={expCategory}
                    options={EXPENSE_CATEGORY_OPTIONS}
                    ariaLabel="Категория расхода"
                    onChange={(val) => setExpCategory(val as 'food' | 'vet' | 'shelter')}
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="exp-sum">
                    Сумма по чеку, <BynIcon /> *
                  </label>
                  <input
                    id="exp-sum"
                    type="number"
                    min={1}
                    step={1}
                    className="field-input field-input--gray tabular"
                    value={expAmount}
                    onChange={(e) => setExpAmount(e.target.value)}
                    required
                  />
                </div>
              </div>
              <div className="form-field">
                <label htmlFor="exp-note">Комментарий для прозрачности</label>
                <input
                  id="exp-note"
                  type="text"
                  className="field-input field-input--gray"
                  placeholder="Пояснение по чеку или ветклинике"
                  value={expNote}
                  onChange={(e) => setExpNote(e.target.value)}
                />
              </div>
              <div>
                <button type="submit" className="btn btn--primary" disabled={expSaving}>
                  <CheckCircle2 size={17} />
                  <span>{expSaving ? 'Публикуем...' : 'Опубликовать чек в «Честный отчёт»'}</span>
                </button>
              </div>
            </form>
          )}

          <div
            style={{
              marginTop: 24,
              paddingTop: 16,
              borderTop: '1px solid var(--t-border)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 12,
            }}
          >
            <span style={{ fontSize: 13, color: 'var(--t-ink-subtle)' }}>
              Изменения видны всем участникам демо. Обновите данные, чтобы увидеть новые заявки.
            </span>
            <button type="button" className="btn btn--ghost btn--sm" onClick={onRefresh}>
              <RotateCcw size={14} />
              <span>Обновить данные</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
