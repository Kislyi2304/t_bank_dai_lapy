import type {
  AdoptionRequest, AppState, Donation, Expense, NewAdoptionInput, NewDonationInput,
  NewExpenseInput, NewPetInput, Pet, PetPatch, VolunteerUser,
} from '../types/models';

const GUEST_KEY = 'dai_lapu_guest';
const USER_KEY = 'dai_lapu_user_v3_by';
const API_BASE = import.meta.env.VITE_API_URL?.replace(/\/$/, '') || '/api';

type ApiPet = Omit<Pet, 'id' | 'ageMonths'> & { id: number; age: number; ageMonths?: number };

function toPet({ id, age, ...pet }: ApiPet): Pet {
  return {
    ...pet,
    id: String(id),
    ageMonths: pet.ageMonths ?? age * 12,
    photos: pet.photos?.length ? pet.photos : ['/brand/dai-lapu-logo.svg'],
    character: pet.character ?? [],
  };
}

export function accountId(email: string) {
  return `vol-${encodeURIComponent(email.trim().toLowerCase())}`;
}

export function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : 'Не удалось получить ответ сервера';
}

class ApiError extends Error {
  readonly status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

async function request<T>(path: string, method = 'GET', body?: unknown, profile?: string): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers: {
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...(profile ? { 'X-Demo-Profile': profile } : {}),
    },
    body: JSON.stringify(body),
  }).catch(() => { throw new Error('Нет связи с сервером. Проверьте запуск Spring Boot.'); });
  if (!res.ok) {
    const data = await res.json().catch(() => null);
    throw new ApiError(res.status, data?.error || `Ошибка сервера (${res.status})`);
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}

async function listPets(params = new URLSearchParams()): Promise<Pet[]> {
  const results = await request<ApiPet[]>(params.size ? `/pets?${params}` : '/pets');
  return results.map(toPet);
}

async function loadPets(id?: string): Promise<Pet[]> {
  if (!id) return listPets();
  try {
    return [toPet(await request<ApiPet>(`/pets/${encodeURIComponent(id)}`))];
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) return [];
    throw err;
  }
}

export const api = {
  listPets,
  profileId(user: VolunteerUser | null): string {
    if (user) return user.id;
    let guest = localStorage.getItem(GUEST_KEY);
    if (!guest) {
      const bytes = crypto.getRandomValues(new Uint8Array(16));
      guest = 'guest-' + Array.from(bytes, (n) => n.toString(16).padStart(2, '0')).join('');
      localStorage.setItem(GUEST_KEY, guest);
    }
    return guest;
  },

  async loadState(profile: string, petId?: string): Promise<AppState> {
    const [pets, donations, expenses, adoptions, ids] = await Promise.all([
      loadPets(petId), request<Donation[]>('/donations'), request<Expense[]>('/expenses'),
      request<AdoptionRequest[]>('/adoptions'),
      request<number[]>('/interests', 'GET', undefined, profile),
    ]);
    return { pets, donations, expenses, adoptions, interestIds: ids.map(String) };
  },

  setInterest: (profile: string, petId: string, save: boolean) =>
    request<void>(`/interests/${petId}`, save ? 'PUT' : 'DELETE', undefined, profile),

  async login(user: VolunteerUser) {
    const guestId = localStorage.getItem(GUEST_KEY);
    if (guestId) {
      await request<void>('/interests/claim', 'POST', { guestId }, user.id);
      localStorage.removeItem(GUEST_KEY);
    }
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  },

  async savePet(input: NewPetInput, createdBy: string, id?: string) {
    const body = { ...input, age: Math.floor(input.ageMonths / 12), createdBy };
    return toPet(await request<ApiPet>(id ? `/pets/${id}` : '/pets', id ? 'PUT' : 'POST', body));
  },

  async patchPet(id: string, patch: PetPatch) {
    return toPet(await request<ApiPet>(`/pets/${id}`, 'PATCH', patch));
  },

  deletePet: (id: string) => request<void>(`/pets/${id}`, 'DELETE'),

  async createDonation(input: NewDonationInput) {
    const result = await request<{ donation: Donation; updatedPet: ApiPet | null }>(
      '/donations', 'POST', input
    );
    return { donation: result.donation, updatedPet: result.updatedPet && toPet(result.updatedPet) };
  },

  async createAdoption(input: NewAdoptionInput, profileId: string) {
    const result = await request<{ request: AdoptionRequest; updatedPet: ApiPet }>(
      `/pets/${input.petId}/adopt`, 'POST', { ...input, profileId }
    );
    return { request: result.request, updatedPet: toPet(result.updatedPet) };
  },

  updateAdoptionStatus: (id: string, status: AdoptionRequest['status']) =>
    request<AdoptionRequest>(`/adoptions/${id}`, 'PATCH', { status }),
  createExpense: (input: NewExpenseInput) => request<Expense>('/expenses', 'POST', input),

  getSavedUser(): VolunteerUser | null {
    try {
      const user: VolunteerUser | null = JSON.parse(localStorage.getItem(USER_KEY) || 'null');
      if (!user?.email || !user.id) return null;
      if (/^vol-\d+$/.test(user.id)) user.id = accountId(user.email);
      return user;
    } catch {
      return null;
    }
  },

  logout() {
    localStorage.removeItem(USER_KEY);
  },
};
