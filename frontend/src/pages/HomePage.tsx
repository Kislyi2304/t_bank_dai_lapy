import { useState } from 'react';
import { ArrowRight, Heart, MapPin, ShieldCheck } from 'lucide-react';
import { AnimatedNumber } from '../components/AnimatedNumber';
import { Money } from '../components/Money';
import type { Donation, Expense, Pet } from '../types/models';
import { formatAge, STATUS_LABEL } from '../utils/format';

interface HomePageProps {
  pets: Pet[];
  donations: Donation[];
  expenses: Expense[];
  adoptionsCount: number;
  onNavigate: (to: string) => void;
}

const PRESETS = [10, 20, 50, 100];

export function HomePage({
  pets,
  donations,
  expenses,
  adoptionsCount,
  onNavigate,
}: HomePageProps) {
  const [selectedAmount, setSelectedAmount] = useState<number>(20);

  const totalCollected = donations.reduce((acc, d) => acc + d.amount, 0);
  const totalSpent = expenses.reduce((acc, e) => acc + e.amount, 0);
  const transparencyPct =
    totalCollected > 0 ? Math.min(100, Math.round((totalSpent / totalCollected) * 100)) : 0;

  const featuredPet = pets.find((p) => p.status === 'looking') || pets[0];
  const previewPets = pets.slice(0, 3);

  return (
    <div className="page-enter">
      <section className="hero">
        <div className="container hero__grid">
          <div>
            <h1 className="hero__title">Помогите питомцу найти дом</h1>
            <p className="hero__lead">
              Открытая платформа для приютов и волонтёров Беларуси. Выбирайте нового друга в
              каталоге или поддержите сбор на корм и лечение — каждый рубль виден в честном отчёте.
            </p>

            <div className="hero__cta-row">
              <button
                type="button"
                className="btn btn--dark btn--lg"
                onClick={() => onNavigate('/pets')}
              >
                Выбрать питомца
              </button>
              <button
                type="button"
                className="btn btn--secondary btn--lg"
                onClick={() => onNavigate('/report')}
              >
                Честный отчёт
              </button>
            </div>

            <div className="hero__metrics">
              <div>
                <div className="hero-metric__val tabular">
                  <Money amount={totalCollected} animated />
                </div>
                <div className="hero-metric__label">Собрано на помощь животным</div>
              </div>
              <div>
                <div className="hero-metric__val tabular">
                  <AnimatedNumber value={pets.length} />
                </div>
                <div className="hero-metric__label">Питомцев в каталоге</div>
              </div>
              <div>
                <div className="hero-metric__val tabular">
                  <AnimatedNumber value={adoptionsCount} />
                </div>
                <div className="hero-metric__label">Заявок «Забрать в семью»</div>
              </div>
            </div>
          </div>

          <div className="hero-card">
            {featuredPet && (
              <div
                className="hero-card__pet"
                role="button"
                tabIndex={0}
                onClick={() => onNavigate(`/pets/${featuredPet.id}`)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onNavigate(`/pets/${featuredPet.id}`);
                  }
                }}
              >
                <img
                  src={featuredPet.photos[0]}
                  alt={featuredPet.name}
                  className="hero-card__avatar"
                />
                <div style={{ minWidth: 0, flex: 1 }}>
                  <h2 className="hero-card__pet-title">
                    {featuredPet.name}, {formatAge(featuredPet.ageMonths)}
                  </h2>
                  <p className="hero-card__pet-meta">
                    <MapPin
                      size={13}
                      style={{ display: 'inline', verticalAlign: '-2px', marginRight: 4 }}
                    />
                    {featuredPet.city} · {featuredPet.shelter}
                  </p>
                  <div style={{ marginTop: 8 }}>
                    <div
                      className="tabular"
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        fontSize: 12,
                        color: 'var(--t-ink-muted)',
                        marginBottom: 4,
                      }}
                    >
                      <span>
                        Собрано <Money amount={featuredPet.collectedAmount} />
                      </span>
                      <span>
                        из <Money amount={featuredPet.goalAmount} />
                      </span>
                    </div>
                    <div className="progress-track">
                      <div
                        className="progress-fill"
                        style={{
                          width: `${Math.min(100, Math.round((featuredPet.collectedAmount / Math.max(1, featuredPet.goalAmount)) * 100))}%`,
                        }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            <p className="hero-card__label">Быстрое пожертвование на корм и лечение</p>
            <div className="preset-row">
              {PRESETS.map((amount) => (
                <button
                  key={amount}
                  type="button"
                  className={`preset-chip tabular ${selectedAmount === amount ? 'preset-chip--active' : ''}`}
                  onClick={() => setSelectedAmount(amount)}
                >
                  <Money amount={amount} />
                </button>
              ))}
            </div>

            <button
              type="button"
              className="btn btn--primary btn--lg btn--full"
              onClick={() =>
                onNavigate(
                  `/donate?amount=${selectedAmount}${featuredPet ? `&petId=${featuredPet.id}` : ''}`
                )
              }
            >
              <Heart size={18} />
              <span className="tabular">
                Перевести <Money amount={selectedAmount} />
              </span>
            </button>
            <p className="hero-card__hint">
              Симуляция перевода · сумма сразу обновится в честном отчёте
            </p>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <h2 className="section-title">Ждут семью прямо сейчас</h2>
              <p className="section-subtitle">
                Познакомьтесь с подопечными белорусских приютов — в каталоге ещё больше животных.
              </p>
            </div>
            <button
              type="button"
              className="btn btn--secondary"
              onClick={() => onNavigate('/pets')}
            >
              <span>Все питомцы ({pets.length})</span>
              <ArrowRight size={16} />
            </button>
          </div>

          <div className="pet-grid">
            {previewPets.map((pet) => {
              const pct = Math.min(
                100,
                Math.round((pet.collectedAmount / Math.max(1, pet.goalAmount)) * 100)
              );
              return (
                <article key={pet.id} className="pet-card">
                  <div
                    className="pet-card__media"
                    onClick={() => onNavigate(`/pets/${pet.id}`)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onNavigate(`/pets/${pet.id}`);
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
                    </div>
                  </div>

                  <div className="pet-card__body">
                    <div className="pet-card__top">
                      <h3
                        className="pet-card__name"
                        onClick={() => onNavigate(`/pets/${pet.id}`)}
                      >
                        {pet.name}
                      </h3>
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
                    </div>

                    <div className="pet-card__actions">
                      <button
                        type="button"
                        className="btn btn--dark btn--sm"
                        onClick={() => onNavigate(`/pets/${pet.id}`)}
                      >
                        Подробнее
                      </button>
                      <button
                        type="button"
                        className="btn btn--primary btn--sm"
                        onClick={() => onNavigate(`/donate?amount=20&petId=${pet.id}`)}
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
        </div>
      </section>

      <section className="section section--dark">
        <div className="container">
          <div className="section-header">
            <div>
              <h2 className="section-title">Прозрачность каждого перевода</h2>
              <p className="section-subtitle">
                Все пожертвования и чеки приютов публикуются в открытом отчёте.
              </p>
            </div>
            <button
              type="button"
              className="btn btn--primary"
              onClick={() => onNavigate('/report')}
            >
              <span>Открыть честный отчёт</span>
              <ArrowRight size={16} />
            </button>
          </div>

          <div className="kpi-grid" style={{ marginBottom: 0 }}>
            <div className="kpi-card">
              <div className="kpi-card__value tabular">
                <Money amount={totalCollected} />
              </div>
              <div className="kpi-card__label">Собрано всего</div>
              <div className="kpi-card__sub tabular">{donations.length} пожертвований</div>
            </div>
            <div className="kpi-card">
              <div className="kpi-card__value tabular">
                <Money amount={totalSpent} />
              </div>
              <div className="kpi-card__label">Потрачено по чекам</div>
              <div className="kpi-card__sub tabular">{expenses.length} проверенных отчёта</div>
            </div>
            <div className="kpi-card">
              <div className="kpi-card__value tabular">{transparencyPct}%</div>
              <div className="kpi-card__label">Подтверждено чеками</div>
              <div className="kpi-card__sub">Корм, ветклиники и содержание</div>
            </div>
            <div className="kpi-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, color: 'var(--t-yellow)', fontWeight: 600, fontSize: 15 }}>
                  <ShieldCheck size={18} />
                  <span>Для приютов</span>
                </div>
                <div className="kpi-card__label" style={{ marginTop: 10 }}>
                  Размещайте питомцев и публикуйте отчёты в кабинете волонтёра
                </div>
              </div>
              <button
                type="button"
                className="btn btn--secondary btn--sm"
                style={{ marginTop: 16, alignSelf: 'flex-start' }}
                onClick={() => onNavigate('/admin')}
              >
                Кабинет приюта
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
