import type {
  AdoptionRequest, AppState, Donation, Expense, NewAdoptionInput, NewDonationInput,
  NewExpenseInput, NewPetInput, Pet, PetStatus, VolunteerUser,
} from '../types/models';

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

async function request<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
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
  async loadState(petId?: string): Promise<AppState> {
    const [pets, donations, expenses, adoptions] = await Promise.all([
      loadPets(petId), request<Donation[]>('/donations'), request<Expense[]>('/expenses'),
      request<AdoptionRequest[]>('/adoptions'),
    ]);
    return { pets, donations, expenses, adoptions };
  },

  async savePet(input: NewPetInput, createdBy: string, id?: string) {
    const body = { ...input, age: Math.floor(input.ageMonths / 12), createdBy };
    return toPet(await request<ApiPet>(id ? `/pets/${id}` : '/pets', id ? 'PUT' : 'POST', body));
  },

  async updatePetStatus(id: string, status: PetStatus) {
    return toPet(await request<ApiPet>(`/pets/${id}`, 'PATCH', { status }));
  },

  deletePet: (id: string) => request<void>(`/pets/${id}`, 'DELETE'),

  async createDonation(input: NewDonationInput) {
    const result = await request<{ donation: Donation; updatedPet: ApiPet | null }>(
      '/donations', 'POST', input
    );
    return { donation: result.donation, updatedPet: result.updatedPet && toPet(result.updatedPet) };
  },

  async createAdoption(input: NewAdoptionInput) {
    const result = await request<{ request: AdoptionRequest; updatedPet: ApiPet }>(
      `/pets/${input.petId}/adopt`, 'POST', input
    );
    return { request: result.request, updatedPet: toPet(result.updatedPet) };
  },

  updateAdoptionStatus: (id: string, status: AdoptionRequest['status']) =>
    request<AdoptionRequest>(`/adoptions/${id}`, 'PATCH', { status }),
  createExpense: (input: NewExpenseInput) => request<Expense>('/expenses', 'POST', input),

  getSavedUser(): VolunteerUser | null {
    try {
      return JSON.parse(localStorage.getItem(USER_KEY) || 'null');
    } catch {
      return null;
    }
  },

  saveUser(user: VolunteerUser | null) {
    if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
    else localStorage.removeItem(USER_KEY);
  },
};
