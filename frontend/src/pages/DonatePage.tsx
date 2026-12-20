import { useEffect, useMemo, useState } from 'react';
import { Check, Heart, ShieldCheck } from 'lucide-react';
import { CustomSelect } from '../components/CustomSelect';
import { BynIcon, Money } from '../components/Money';
import type { Donation, DonationCategory, NewDonationInput, Pet } from '../types/models';
import { CATEGORY_LABEL, formatRelativeDate } from '../utils/format';

interface DonatePageProps {
  pets: Pet[];
  donations: Donation[];
  initialAmount: number;
  initialPetId: string;
  onSubmit: (input: NewDonationInput) => Promise<Donation>;
  onNavigate: (to: string) => void;
}

const PRESET_AMOUNTS = [10, 20, 50, 100];

const CATEGORY_OPTIONS = [
  { value: 'food', label: 'Корм и питание' },
  { value: 'vet', label: 'Лечение и вакцинация' },
  { value: 'shelter', label: 'Содержание и утепление приютов' },
  { value: 'pet', label: 'Адресная помощь конкретному питомцу' },
];

export function DonatePage({
  pets,
  donations,
  initialAmount,
  initialPetId,
  onSubmit,
  onNavigate,
}: DonatePageProps) {
  const [amount, setAmount] = useState<string>(String(initialAmount || 20));
  const [category, setCategory] = useState<DonationCategory>(initialPetId ? 'pet' : 'food');
  const [petId, setPetId] = useState<string>(initialPetId || '');
  const [donorName, setDonorName] = useState('');
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [receipt, setReceipt] = useState<Donation | null>(null);

  useEffect(() => {
    if (initialAmount > 0) setAmount(String(initialAmount));
    if (initialPetId) {
      setCategory('pet');
      setPetId(initialPetId);
    }
  }, [initialAmount, initialPetId]);

  const petOptions = useMemo(
    () =>
      pets.map((p) => ({
        value: p.id,
        label: `${p.name} (${p.city} · ${p.shelter})`,
      })),
    [pets]
  );

  const numericAmount = Number(amount.replace(',', '.').replace(/\s+/g, ''));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!Number.isFinite(numericAmount) || numericAmount < 1) {
      setError('Введите сумму от 1 белорусского рубля.');
      return;
    }
    if (numericAmount > 50000) {
      setError('Укажите корректную сумму до 50 000 белорусских рублей.');
      return;
    }
    if (category === 'pet' && !pets.some((pet) => pet.id === petId)) {
      setError('Выберите питомца для адресной помощи.');
      return;
    }

    const chosenPet = pets.find((p) => p.id === petId);
    setError('');
    setSubmitting(true);
    try {
      const created = await onSubmit({
        amount: Math.round(numericAmount),
        donorName,
        comment,
        category,
        petId: category === 'pet' ? chosenPet?.id : undefined,
        petName: category === 'pet' ? chosenPet?.name : undefined,
      });
      setReceipt(created);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось сохранить пожертвование');
    } finally {
      setSubmitting(false);
    }
  };

  const resetForAnother = () => {
    setReceipt(null);
    setAmount('20');
    setComment('');
    setError('');
  };

  return (
    <section className="section section--compact page-enter">
      <div className="container">
        <div className="section-header">
          <div>
            <h1 className="section-title">Поддержать приюты</h1>
            <p className="section-subtitle">
              100% поступлений направляются на корм, лечение и содержание питомцев, а каждая сумма
              сразу появляется в открытом честном отчёте.
            </p>
          </div>
        </div>

        <div className="donate-layout">
          <div className="panel">
            {receipt ? (
              <div className="receipt-success">
                <div className="receipt-success__icon">
                  <Check size={28} />
                </div>
                <div
                  style={{ fontFamily: 'var(--font-display)', fontSize: 34, fontWeight: 700 }}
                  className="tabular"
                >
                  <Money amount={receipt.amount} />
                </div>
                <p style={{ margin: '8px 0 0', color: 'var(--t-ink-muted)', fontSize: 15 }}>
                  Демо-пожертвование учтено в отчёте. Деньги не списаны.
                </p>

                <div className="receipt-box">
                  <div className="receipt-box__row">
                    <span style={{ color: 'var(--t-ink-muted)' }}>Отправитель</span>
                    <strong>{receipt.donorName}</strong>
                  </div>
                  <div className="receipt-box__row">
                    <span style={{ color: 'var(--t-ink-muted)' }}>Назначение</span>
                    <strong>
                      {receipt.petName
                        ? `Питомец ${receipt.petName}`
                        : CATEGORY_LABEL[receipt.category]}
                    </strong>
                  </div>
                  {receipt.comment && (
                    <div className="receipt-box__row">
                      <span style={{ color: 'var(--t-ink-muted)' }}>Комментарий</span>
                      <span style={{ textAlign: 'right' }}>{receipt.comment}</span>
                    </div>
                  )}
                  <div className="receipt-box__row">
                    <span style={{ color: 'var(--t-ink-muted)' }}>Статус</span>
                    <span style={{ color: 'var(--t-positive)', fontWeight: 600 }}>
                      Демо-перевод · Успешно
                    </span>
                  </div>
                </div>

                <div style={{ display: 'grid', gap: 10 }}>
                  <button
                    type="button"
                    className="btn btn--primary btn--lg btn--full"
                    onClick={() => onNavigate('/report')}
                  >
                    Посмотреть в честном отчёте
                  </button>
                  <button
                    type="button"
                    className="btn btn--secondary btn--full"
                    onClick={resetForAnother}
                  >
                    Сделать ещё одно пожертвование
                  </button>
                </div>
              </div>
            ) : (
              <form className="form-grid" onSubmit={handleSubmit} noValidate>
                {error && <div className="form-error">{error}</div>}

                <div className="form-field">
                  <label htmlFor="donate-amount">
                    Сумма пожертвования, <BynIcon />
                  </label>
                  <div className="preset-row" style={{ marginBottom: 10 }}>
                    {PRESET_AMOUNTS.map((val) => (
                      <button
                        key={val}
                        type="button"
                        className={`preset-chip tabular ${numericAmount === val ? 'preset-chip--active' : ''}`}
                        onClick={() => {
                          setAmount(String(val));
                          setError('');
                        }}
                      >
                        <Money amount={val} />
                      </button>
                    ))}
                  </div>
                  <input
                    id="donate-amount"
                    type="number"
                    inputMode="numeric"
                    min={1}
                    max={50000}
                    step={1}
                    className="field-input field-input--gray tabular"
                    placeholder="Введите любую сумму от 1"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    required
                  />
                  <p className="form-hint">Можно указать любую целую сумму от 1 белорусского рубля.</p>
                </div>

                <div className="form-field">
                  <label>На что направить средства</label>
                  <CustomSelect
                    value={category}
                    options={CATEGORY_OPTIONS}
                    ariaLabel="На что направить средства"
                    onChange={(val) => {
                      const next = val as DonationCategory;
                      setCategory(next);
                      if (next !== 'pet') setPetId('');
                    }}
                  />
                </div>

                {category === 'pet' && (
                  <div className="form-field">
                    <label>Выберите питомца</label>
                    <CustomSelect
                      value={petId}
                      options={petOptions}
                      placeholder="Выберите питомца из каталога"
                      ariaLabel="Выберите питомца"
                      onChange={(val) => setPetId(val)}
                    />
                  </div>
                )}

                <div className="form-field">
                  <label htmlFor="donate-name">Ваше имя (необязательно)</label>
                  <input
                    id="donate-name"
                    type="text"
                    className="field-input field-input--gray"
                    placeholder="Анонимный помощник"
                    value={donorName}
                    onChange={(e) => setDonorName(e.target.value)}
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="donate-comment">Пожелание или комментарий</label>
                  <textarea
                    id="donate-comment"
                    rows={3}
                    className="field-textarea field-textarea--gray"
                    placeholder="Например: на вкусный корм и тёплую лежанку"
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                  />
                </div>

                <button
                  type="submit"
                  className="btn btn--primary btn--lg btn--full"
                  disabled={submitting}
                >
                  <Heart size={18} />
                  <span className="tabular">
                    {submitting ? (
                      'Обрабатываем...'
                    ) : (
                      <>
                        Поддержать на{' '}
                        <Money amount={Number.isFinite(numericAmount) && numericAmount > 0 ? numericAmount : 0} />
                      </>
                    )}
                  </span>
                </button>

                <p
                  style={{
                    margin: 0,
                    fontSize: 12,
                    color: 'var(--t-ink-subtle)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 6,
                  }}
                >
                  <ShieldCheck size={14} />
                  <span>Платёж симулируется для демо, списание с карты не происходит</span>
                </p>
              </form>
            )}
          </div>

          <div className="panel">
            <h2 className="panel__title">Последние поступления</h2>
            <p className="panel__desc">
              Ваш перевод появится в этом списке и в «Честном отчёте» сразу после подтверждения.
            </p>
            <div className="feed-list">
              {donations.slice(0, 6).map((d) => (
                <div key={d.id} className="feed-item">
                  <div className="feed-item__head">
                    <span className="feed-item__name">{d.donorName}</span>
                    <span className="feed-item__amount tabular">
                      <Money amount={d.amount} prefix="+" />
                    </span>
                  </div>
                  {d.comment && <p className="feed-item__comment">«{d.comment}»</p>}
                  <div className="feed-item__meta">
                    <span>{d.petName ? `Для ${d.petName}` : CATEGORY_LABEL[d.category]}</span>
                    <span>·</span>
                    <span>{formatRelativeDate(d.createdAt)}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
