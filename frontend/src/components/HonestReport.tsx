import { useMemo } from 'react';
import { Heart, ReceiptText, TrendingUp } from 'lucide-react';
import type { Donation, Expense } from '../types/models';
import { CATEGORY_LABEL, formatRelativeDate, formatRub, formatShortDay } from '../utils/format';
import { AnimatedNumber } from './AnimatedNumber';
import { BynIcon, Money } from './Money';

interface HonestReportProps {
  donations: Donation[];
  expenses: Expense[];
  onOpenDonate: () => void;
}

const EXPENSE_META: Record<'food' | 'vet' | 'shelter', { label: string; color: string }> = {
  food: { label: 'Корм и лечебное питание', color: 'var(--t-teal)' },
  vet: { label: 'Ветеринария, операции и прививки', color: 'var(--t-blue)' },
  shelter: { label: 'Вольеры, уход и санитария', color: 'var(--t-purple)' },
};

export function HonestReport({ donations, expenses, onOpenDonate }: HonestReportProps) {
  const totalCollected = useMemo(
    () => donations.reduce((acc, d) => acc + d.amount, 0),
    [donations]
  );

  const totalSpent = useMemo(
    () => expenses.reduce((acc, e) => acc + e.amount, 0),
    [expenses]
  );

  const reserve = Math.max(0, totalCollected - totalSpent);

  const breakdown = useMemo(() => {
    const totals: Record<'food' | 'vet' | 'shelter', number> = {
      food: 0,
      vet: 0,
      shelter: 0,
    };
    for (const exp of expenses) {
      totals[exp.category] += exp.amount;
    }
    const base = Math.max(1, totalSpent);
    return (['food', 'vet', 'shelter'] as const).map((key) => ({
      key,
      label: EXPENSE_META[key].label,
      color: EXPENSE_META[key].color,
      amount: totals[key],
      pct: Math.round((totals[key] / base) * 100),
    }));
  }, [expenses, totalSpent]);

  // 7-day collection dynamics grouped by date
  const chartDays = useMemo(() => {
    const byDay = new Map<string, number>();
    for (const d of donations) {
      const key = d.createdAt.slice(0, 10);
      byDay.set(key, (byDay.get(key) || 0) + d.amount);
    }
    const sortedKeys = Array.from(byDay.keys()).sort();
    const last7 = sortedKeys.slice(-7);
    const maxVal = Math.max(1, ...last7.map((k) => byDay.get(k) || 0));
    return last7.map((key, idx) => {
      const val = byDay.get(key) || 0;
      return {
        key,
        label: formatShortDay(key),
        amount: val,
        heightPct: Math.max(8, Math.round((val / maxVal) * 100)),
        isLatest: idx === last7.length - 1,
      };
    });
  }, [donations]);

  return (
    <section className="section section--compact page-enter">
      <div className="container">
        <div className="section-header">
          <div>
            <h1 className="section-title">Честный отчёт и аналитика</h1>
            <p className="section-subtitle">
              Каждое пожертвование сразу попадает в общий счётчик, а приюты публикуют чеки по
              закупкам корма, лекарств и содержания вольеров.
            </p>
          </div>
          <button type="button" className="btn btn--primary" onClick={onOpenDonate}>
            <Heart size={18} />
            <span>Поддержать сбор</span>
          </button>
        </div>

        <div className="kpi-grid">
          <div className="kpi-card">
            <div className="kpi-card__value tabular">
              <Money amount={totalCollected} animated />
            </div>
            <div className="kpi-card__label">Собрано всего</div>
            <div className="kpi-card__sub tabular">{donations.length} пожертвований</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-card__value tabular">
              <Money amount={totalSpent} animated />
            </div>
            <div className="kpi-card__label">Потрачено по чекам</div>
            <div className="kpi-card__sub tabular">
              {expenses.length} подтверждённых отчёта
            </div>
          </div>
          <div className="kpi-card">
            <div className="kpi-card__value tabular">
              <Money amount={reserve} animated />
            </div>
            <div className="kpi-card__label">В резерве приютов</div>
            <div className="kpi-card__sub">На экстренную ветеринарную помощь</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-card__value tabular">
              <AnimatedNumber
                value={totalCollected > 0 ? Math.min(100, Math.round((totalSpent / totalCollected) * 100)) : 0}
                formatter={(v) => `${Math.round(v)}%`}
              />
            </div>
            <div className="kpi-card__label">Прозрачно отчитано</div>
            <div className="kpi-card__sub">С привязкой к фискальным чекам</div>
          </div>
        </div>

        <div className="report-grid">
          {/* Left: Spending allocation + Verified receipts */}
          <div className="panel">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
              <ReceiptText size={22} />
              <h3 className="panel__title" style={{ margin: 0 }}>
                На что пошли средства
              </h3>
            </div>
            <p className="panel__desc">
              Распределение подтверждённых расходов приютов по статьям
            </p>

            <div className="stacked-bar" aria-label="Структура расходов">
              {breakdown.map((item) => (
                <div
                  key={item.key}
                  className="stacked-bar__seg"
                  style={{
                    width: `${Math.max(item.amount > 0 ? 4 : 0, item.pct)}%`,
                    background: item.color,
                  }}
                  title={`${item.label}: ${formatRub(item.amount)} (${item.pct}%)`}
                />
              ))}
            </div>

            <div className="cat-list">
              {breakdown.map((item) => (
                <div key={item.key} className="cat-item">
                  <div className="cat-item__left">
                    <span className="cat-dot" style={{ background: item.color }} />
                    <span>{item.label}</span>
                  </div>
                  <div className="cat-item__right tabular">
                    <Money amount={item.amount} />
                    <span className="cat-item__pct">{item.pct}%</span>
                  </div>
                </div>
              ))}
            </div>

            <h4 style={{ margin: '0 0 12px', fontSize: 16, fontWeight: 700 }}>
              Последние расходы и чеки
            </h4>
            <div className="receipt-list">
              {expenses.map((exp) => (
                <div key={exp.id} className="receipt-item">
                  <div>
                    <p className="receipt-item__title">{exp.title}</p>
                    <div className="receipt-item__meta">
                      {exp.shelter} · {formatShortDay(exp.date)}
                      {exp.note ? ` · ${exp.note}` : ''}
                    </div>
                    <span className="receipt-item__code">{exp.receiptCode}</span>
                  </div>
                  <div className="receipt-item__amount tabular">
                    <Money amount={exp.amount} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Daily dynamics chart + Live donations feed */}
          <div className="panel">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
              <TrendingUp size={22} />
              <h3 className="panel__title" style={{ margin: 0 }}>
                Динамика сборов
              </h3>
            </div>
            <p className="panel__desc">
              Поступления по дням и живая лента переводов
            </p>

            <div className="chart-box">
              <div className="chart-bars" role="img" aria-label="График поступлений по дням">
                {chartDays.map((day) => (
                  <div key={day.key} className="chart-col">
                    <span className="chart-col__val tabular">
                      {day.amount >= 1000 ? (
                        <>
                          {(day.amount / 1000).toFixed(1)}к
                          <BynIcon />
                        </>
                      ) : (
                        <Money amount={day.amount} />
                      )}
                    </span>
                    <div
                      className={`chart-col__bar ${day.isLatest ? 'chart-col__bar--latest' : ''}`}
                      style={{ height: `${day.heightPct}%` }}
                      title={`${day.label}: ${formatRub(day.amount)}`}
                    />
                    <span className="chart-col__day">{day.label}</span>
                  </div>
                ))}
              </div>
            </div>

            <h4 style={{ margin: '0 0 12px', fontSize: 16, fontWeight: 700 }}>
              Последние пожертвования ({donations.length})
            </h4>
            <div className="feed-list">
              {donations.map((d) => (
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
