import { useCallback, useEffect, useMemo, useState } from 'react';
import { Header } from './components/Header';
import { HonestReport } from './components/HonestReport';
import { IntroReveal } from './components/IntroReveal';
import { PetCatalog } from './components/PetCatalog';
import { PetFormModal } from './components/PetFormModal';
import { SEED_STATE } from './data/seed';
import { useRouter } from './hooks/useRouter';
import { useTheme } from './hooks/useTheme';
import { AdminPage } from './pages/AdminPage';
import { DonatePage } from './pages/DonatePage';
import { HomePage } from './pages/HomePage';
import { PetDetailPage } from './pages/PetDetailPage';
import { api, errorMessage } from './services/api';
import type {
  AdoptionRequest,
  AppState,
  Donation,
  NewAdoptionInput,
  NewDonationInput,
  NewExpenseInput,
  NewPetInput,
  Pet,
  PetStatus,
  VolunteerUser,
} from './types/models';
import { formatRub } from './utils/format';

export function App() {
  const { pathname, params, navigate } = useRouter();
  const { theme, toggleTheme } = useTheme();

  const [state, setState] = useState<AppState>({
    pets: [],
    donations: [],
    expenses: [],
    adoptions: [],
  });
  const [loading, setLoading] = useState(true);
  const [introDone, setIntroDone] = useState(false);
  const [user, setUser] = useState<VolunteerUser | null>(() => api.getSavedUser());

  const handleIntroDone = useCallback(() => setIntroDone(true), []);

  const introPhotos = useMemo(() => {
    const list = (state.pets.length ? state.pets : SEED_STATE.pets)
      .map((p) => p.photos[0])
      .filter(Boolean);
    return list.slice(0, 4);
  }, [state.pets]);

  // Add/Edit pet modal (admin-only)
  const [petFormOpen, setPetFormOpen] = useState(false);
  const [editingPet, setEditingPet] = useState<Pet | null>(null);

  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => setToast(msg);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 4000);
    return () => window.clearTimeout(t);
  }, [toast]);

  const [loadError, setLoadError] = useState('');
  const [revision, setRevision] = useState(0);
  const refresh = () => setRevision((value) => value + 1);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadError('');
    const detail = pathname.match(/^\/pets\/(\d+)$/);
    api.loadState(detail?.[1])
      .then((loaded) => { if (active) setState(loaded); })
      .catch((err) => { if (active) setLoadError(errorMessage(err)); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [revision, pathname]);

  const pendingAdoptions = useMemo(
    () => state.adoptions.filter((a) => a.status === 'new').length,
    [state.adoptions]
  );

  const openAddPet = () => {
    if (!user) {
      showToast('Добавлять питомцев могут только авторизованные приюты');
      navigate('/admin');
      return;
    }
    setEditingPet(null);
    setPetFormOpen(true);
  };

  const openEditPet = (pet: Pet) => {
    if (!user) {
      navigate('/admin');
      return;
    }
    setEditingPet(pet);
    setPetFormOpen(true);
  };

  const handleSavePet = async (input: NewPetInput, editId?: string) => {
    if (!user) return;
    const saved = await api.savePet(input, user.name, editId);
    if (editId) {
      setState((prev) => ({
        ...prev,
        pets: prev.pets.map((p) => (p.id === editId ? saved : p)),
      }));
      showToast(`Карточка «${saved.name}» обновлена`);
    } else {
      setState((prev) => ({
        ...prev,
        pets: [saved, ...prev.pets],
      }));
      showToast(`Питомец «${saved.name}» добавлен в каталог`);
    }
  };

  const handleDeletePet = async (id: string) => {
    if (!user) return;
    const target = state.pets.find((p) => p.id === id);
    if (!window.confirm(`Удалить карточку «${target?.name}» для всех пользователей?`)) return;
    await api.deletePet(id);
    setState((prev) => ({
      ...prev,
      pets: prev.pets.filter((p) => p.id !== id),
    }));
    if (target) showToast(`Карточка «${target.name}» удалена`);
  };

  const handleUpdatePetStatus = async (id: string, status: PetStatus) => {
    if (!user) return;
    const updated = await api.updatePetStatus(id, status);
    setState((prev) => ({
      ...prev,
      pets: prev.pets.map((p) => (p.id === id ? updated : p)),
    }));
    showToast(`Статус «${updated.name}» обновлён`);
  };

  const handleCreateDonation = async (input: NewDonationInput): Promise<Donation> => {
    const { donation, updatedPet } = await api.createDonation(input);
    setState((prev) => ({
      ...prev,
      donations: [donation, ...prev.donations],
      pets: updatedPet
        ? prev.pets.map((p) => (p.id === updatedPet.id ? updatedPet : p))
        : prev.pets,
    }));
    showToast(`Спасибо! Перевод ${formatRub(donation.amount)} учтён в честном отчёте`);
    return donation;
  };

  const handleCreateAdoption = async (input: NewAdoptionInput) => {
    const { request, updatedPet } = await api.createAdoption(input);
    setState((prev) => ({
      ...prev,
      adoptions: [request, ...prev.adoptions],
      pets: updatedPet
        ? prev.pets.map((p) => (p.id === updatedPet.id ? updatedPet : p))
        : prev.pets,
    }));
    showToast(`Заявка на знакомство с «${input.petName}» сохранена`);
  };

  const handleUpdateAdoptionStatus = async (
    id: string,
    status: AdoptionRequest['status']
  ) => {
    if (!user) return;
    const updated = await api.updateAdoptionStatus(id, status);
    setState((prev) => ({
      ...prev,
      adoptions: prev.adoptions.map((a) => (a.id === id ? updated : a)),
      pets:
        status === 'approved'
          ? prev.pets.map((p) => (p.id === updated.petId ? { ...p, status: 'reserved' } : p))
          : prev.pets,
    }));
    showToast('Статус заявки обновлён');
  };

  const handleAddExpense = async (input: NewExpenseInput) => {
    if (!user) return;
    const created = await api.createExpense(input);
    setState((prev) => ({
      ...prev,
      expenses: [created, ...prev.expenses],
    }));
    showToast(`Чек на ${formatRub(created.amount)} добавлен в «Честный отчёт»`);
  };

  const handleLogin = (loggedUser: VolunteerUser) => {
    api.saveUser(loggedUser);
    setUser(loggedUser);
    showToast(`Вы вошли как ${loggedUser.name}`);
  };

  const handleLogout = () => {
    api.saveUser(null);
    setUser(null);
    setPetFormOpen(false);
    showToast('Вы вышли из кабинета приюта');
  };

  const renderPage = () => {
    if (!loading && loadError) {
      return (
        <section className="section container">
          <div className="empty-state" role="alert">
            <h3>Не удалось загрузить данные</h3>
            <p>{loadError}</p>
            <button type="button" className="btn btn--primary" onClick={refresh}>Повторить</button>
          </div>
        </section>
      );
    }
    if (loading) {
      return (
        <section className="section">
          <div className="container">
            <div className="empty-state">
              <h3>Загружаем данные приютов...</h3>
            </div>
          </div>
        </section>
      );
    }

    if (pathname === '/pets') {
      return (
        <PetCatalog
          pets={state.pets}
          isAdmin={Boolean(user)}
          onSelectPet={(pet) => navigate(`/pets/${pet.id}`)}
          onDonatePet={(pet) => navigate(`/donate?amount=20&petId=${pet.id}`)}
          onOpenAddPet={openAddPet}
        />
      );
    }

    if (pathname.startsWith('/pets/')) {
      const id = pathname.slice('/pets/'.length);
      const pet = state.pets.find((p) => p.id === id) || null;
      return (
        <PetDetailPage
          pet={pet}
          onNavigate={navigate}
          onSubmitAdoption={handleCreateAdoption}
        />
      );
    }

    if (pathname === '/report') {
      return (
        <HonestReport
          donations={state.donations}
          expenses={state.expenses}
          onOpenDonate={() => navigate('/donate')}
        />
      );
    }

    if (pathname === '/donate') {
      const initAmount = Number(params.get('amount')) || 20;
      const initPetId = params.get('petId') || '';
      return (
        <DonatePage
          pets={state.pets}
          donations={state.donations}
          initialAmount={initAmount}
          initialPetId={initPetId}
          onSubmit={handleCreateDonation}
          onNavigate={navigate}
        />
      );
    }

    if (pathname === '/admin') {
      return (
        <AdminPage
          user={user}
          pets={state.pets}
          adoptions={state.adoptions}
          onLogin={handleLogin}
          onLogout={handleLogout}
          onOpenAddPet={openAddPet}
          onEditPet={openEditPet}
          onDeletePet={handleDeletePet}
          onUpdatePetStatus={handleUpdatePetStatus}
          onUpdateAdoptionStatus={handleUpdateAdoptionStatus}
          onAddExpense={handleAddExpense}
          onRefresh={refresh}
        />
      );
    }

    return (
      <HomePage
        pets={state.pets}
        donations={state.donations}
        expenses={state.expenses}
        adoptionsCount={state.adoptions.length}
        onNavigate={navigate}
      />
    );
  };

  return (
    <div className={`app-shell ${introDone ? 'app-shell--revealed' : 'app-shell--under-intro'}`}>
      {!introDone && <IntroReveal photos={introPhotos} onDone={handleIntroDone} />}

      <Header
        pathname={pathname}
        theme={theme}
        user={user}
        pendingAdoptions={pendingAdoptions}
        onToggleTheme={toggleTheme}
        onNavigate={navigate}
      />

      <main className="app-main">{renderPage()}</main>

      <footer className="footer">
        <div className="container footer__inner">
          <div className="footer__brand">
            <img src="/brand/dai-lapu-logo.svg" alt="Дай Лапу" style={{ width: 30, height: 30 }} />
            <span style={{ fontFamily: 'var(--font-display)', fontSize: 15 }}>
              Дай Лапу · Помощь приютам Беларуси
            </span>
          </div>
          <div className="footer__links">
            <button type="button" className="footer__link" onClick={() => navigate('/')}>
              Главная
            </button>
            <button type="button" className="footer__link" onClick={() => navigate('/pets')}>
              Питомцы
            </button>
            <button type="button" className="footer__link" onClick={() => navigate('/report')}>
              Честный отчёт
            </button>
            <button type="button" className="footer__link" onClick={() => navigate('/donate')}>
              Помочь
            </button>
            <button type="button" className="footer__link" onClick={() => navigate('/admin')}>
              Кабинет приюта
            </button>
          </div>
          <div style={{ fontSize: 13 }}>
            Демо · Данные на сервере
          </div>
        </div>
      </footer>

      {user && (
        <PetFormModal
          open={petFormOpen}
          editingPet={editingPet}
          defaultShelter={user.shelter || 'Приют «Лапа помощи»'}
          onClose={() => {
            setPetFormOpen(false);
            setEditingPet(null);
          }}
          onSave={handleSavePet}
        />
      )}

      {toast && (
        <div className="toast" role="status" aria-live="polite">
          <span className="toast__dot" aria-hidden="true" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}

export default App;
