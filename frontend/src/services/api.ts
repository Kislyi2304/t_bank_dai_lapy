import { SEED_STATE } from '../data/seed';
import type {
  AdoptionRequest,
  AppState,
  Donation,
  Expense,
  NewAdoptionInput,
  NewDonationInput,
  NewExpenseInput,
  NewPetInput,
  Pet,
  VolunteerUser,
} from '../types/models';

const STORAGE_KEY = 'dai_lapu_state_v3_by';
const USER_KEY = 'dai_lapu_user_v3_by';
const API_BASE = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, '') || '';

export const isRemoteApiEnabled = Boolean(API_BASE);

function readLocalState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_STATE));
      return structuredClone(SEED_STATE);
    }
    const parsed = JSON.parse(raw) as Partial<AppState>;
    return {
      pets: Array.isArray(parsed.pets) ? parsed.pets : structuredClone(SEED_STATE.pets),
      donations: Array.isArray(parsed.donations) ? parsed.donations : structuredClone(SEED_STATE.donations),
      expenses: Array.isArray(parsed.expenses) ? parsed.expenses : structuredClone(SEED_STATE.expenses),
      adoptions: Array.isArray(parsed.adoptions) ? parsed.adoptions : structuredClone(SEED_STATE.adoptions),
    };
  } catch {
    return structuredClone(SEED_STATE);
  }
}

function writeLocalState(state: AppState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in restricted browsers
  }
}

async function requestJson<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(init?.headers || {}) },
    ...init,
  });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(text || `Ошибка сервера (${res.status})`);
  }
  return (await res.json()) as T;
}

export const api = {
  async loadState(): Promise<AppState> {
    if (isRemoteApiEnabled) {
      const [pets, donations, expenses, adoptions] = await Promise.all([
        requestJson<Pet[]>('/pets'),
        requestJson<Donation[]>('/donations'),
        requestJson<Expense[]>('/expenses'),
        requestJson<AdoptionRequest[]>('/adoptions').catch(() => [] as AdoptionRequest[]),
      ]);
      return { pets, donations, expenses, adoptions };
    }
    return readLocalState();
  },

  async createPet(input: NewPetInput, createdBy?: string): Promise<Pet> {
    if (isRemoteApiEnabled) {
      return requestJson<Pet>('/pets', {
        method: 'POST',
        body: JSON.stringify({ ...input, createdBy }),
      });
    }
    const state = readLocalState();
    const newPet: Pet = {
      ...input,
      id: `pet-${Date.now()}`,
      status: 'looking',
      collectedAmount: 0,
      interestCount: 0,
      createdAt: new Date().toISOString(),
      createdBy,
    };
    state.pets = [newPet, ...state.pets];
    writeLocalState(state);
    return newPet;
  },

  async updatePet(id: string, patch: Partial<Pet>): Promise<Pet> {
    if (isRemoteApiEnabled) {
      return requestJson<Pet>(`/pets/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(patch),
      });
    }
    const state = readLocalState();
    let updated: Pet | undefined;
    state.pets = state.pets.map((p) => {
      if (p.id !== id) return p;
      updated = { ...p, ...patch };
      return updated;
    });
    if (!updated) throw new Error('Питомец не найден');
    writeLocalState(state);
    return updated;
  },

  async deletePet(id: string): Promise<void> {
    if (isRemoteApiEnabled) {
      await requestJson<void>(`/pets/${id}`, { method: 'DELETE' });
      return;
    }
    const state = readLocalState();
    state.pets = state.pets.filter((p) => p.id !== id);
    writeLocalState(state);
  },

  async createDonation(input: NewDonationInput): Promise<{ donation: Donation; updatedPet?: Pet }> {
    if (isRemoteApiEnabled) {
      const donation = await requestJson<Donation>('/donations', {
        method: 'POST',
        body: JSON.stringify(input),
      });
      return { donation };
    }
    const state = readLocalState();
    const donation: Donation = {
      id: `don-${Date.now()}`,
      amount: Math.round(input.amount),
      donorName: input.donorName.trim() || 'Анонимный помощник',
      comment: input.comment.trim(),
      category: input.category,
      petId: input.petId,
      petName: input.petName,
      createdAt: new Date().toISOString(),
    };
    state.donations = [donation, ...state.donations];
    let updatedPet: Pet | undefined;
    if (input.petId) {
      state.pets = state.pets.map((p) => {
        if (p.id !== input.petId) return p;
        updatedPet = { ...p, collectedAmount: p.collectedAmount + donation.amount };
        return updatedPet;
      });
    }
    writeLocalState(state);
    return { donation, updatedPet };
  },

  async createAdoption(input: NewAdoptionInput): Promise<{ request: AdoptionRequest; updatedPet?: Pet }> {
    if (isRemoteApiEnabled) {
      const request = await requestJson<AdoptionRequest>(`/pets/${input.petId}/adopt`, {
        method: 'POST',
        body: JSON.stringify(input),
      });
      return { request };
    }
    const state = readLocalState();
    const request: AdoptionRequest = {
      id: `adopt-${Date.now()}`,
      petId: input.petId,
      petName: input.petName,
      applicantName: input.applicantName.trim(),
      contact: input.contact.trim(),
      comment: input.comment.trim(),
      status: 'new',
      createdAt: new Date().toISOString(),
    };
    state.adoptions = [request, ...state.adoptions];
    let updatedPet: Pet | undefined;
    state.pets = state.pets.map((p) => {
      if (p.id !== input.petId) return p;
      updatedPet = {
        ...p,
        interestCount: p.interestCount + 1,
      };
      return updatedPet;
    });
    writeLocalState(state);
    return { request, updatedPet };
  },

  async updateAdoptionStatus(id: string, status: AdoptionRequest['status']): Promise<AdoptionRequest> {
    if (isRemoteApiEnabled) {
      return requestJson<AdoptionRequest>(`/adoptions/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
    }
    const state = readLocalState();
    let updated: AdoptionRequest | undefined;
    state.adoptions = state.adoptions.map((a) => {
      if (a.id !== id) return a;
      updated = { ...a, status };
      return updated;
    });
    if (!updated) throw new Error('Заявка не найдена');
    if (status === 'approved') {
      state.pets = state.pets.map((p) =>
        p.id === updated!.petId ? { ...p, status: 'reserved' } : p
      );
    }
    writeLocalState(state);
    return updated;
  },

  async createExpense(input: NewExpenseInput): Promise<Expense> {
    if (isRemoteApiEnabled) {
      return requestJson<Expense>('/expenses', {
        method: 'POST',
        body: JSON.stringify(input),
      });
    }
    const state = readLocalState();
    const code = Math.floor(88500 + Math.random() * 1400);
    const expense: Expense = {
      id: `exp-${Date.now()}`,
      title: input.title.trim(),
      category: input.category,
      amount: Math.round(input.amount),
      shelter: input.shelter.trim() || 'Приют «Лапа помощи»',
      date: new Date().toISOString().slice(0, 10),
      receiptCode: `ФД №${code} · Чек проверен`,
      note: input.note.trim(),
    };
    state.expenses = [expense, ...state.expenses];
    writeLocalState(state);
    return expense;
  },

  resetDemoState(): AppState {
    const fresh = structuredClone(SEED_STATE);
    writeLocalState(fresh);
    return fresh;
  },

  getSavedUser(): VolunteerUser | null {
    try {
      const raw = localStorage.getItem(USER_KEY);
      return raw ? (JSON.parse(raw) as VolunteerUser) : null;
    } catch {
      return null;
    }
  },

  saveUser(user: VolunteerUser | null): void {
    try {
      if (!user) localStorage.removeItem(USER_KEY);
      else localStorage.setItem(USER_KEY, JSON.stringify(user));
    } catch {
      // ignore
    }
  },
};
