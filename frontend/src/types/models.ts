export type PetSpecies = 'dog' | 'cat' | 'other';
export type PetGender = 'male' | 'female' | 'unknown';
export type PetStatus = 'looking' | 'reserved' | 'adopted';
export type DonationCategory = 'food' | 'vet' | 'shelter' | 'pet';

export interface Pet {
  id: string;
  name: string;
  species: PetSpecies;
  breed: string;
  ageMonths: number;
  gender: PetGender;
  city: string;
  shelter: string;
  shelterPhone: string;
  description: string;
  character: string[];
  vaccinated: boolean;
  sterilized: boolean;
  photos: string[];
  status: PetStatus;
  goalAmount: number;
  collectedAmount: number;
  interestCount: number;
  hasInterest: boolean;
  createdAt: string;
  createdBy?: string;
}

export type PetPatch = { status: PetStatus } | { hasInterest: boolean };

export interface Donation {
  id: string;
  amount: number;
  donorName: string;
  comment: string;
  category: DonationCategory;
  petId?: string;
  petName?: string;
  createdAt: string;
}

export interface Expense {
  id: string;
  title: string;
  category: 'food' | 'vet' | 'shelter';
  amount: number;
  shelter: string;
  date: string;
  receiptCode: string;
  note: string;
}

export interface AdoptionRequest {
  id: string;
  petId: string;
  petName: string;
  applicantName: string;
  contact: string;
  comment: string;
  status: 'new' | 'contacted' | 'approved';
  createdAt: string;
}

export interface VolunteerUser {
  id: string;
  name: string;
  email: string;
  shelter: string;
  role: 'volunteer' | 'admin';
}

export interface AppState {
  interestIds: string[];
  pets: Pet[];
  donations: Donation[];
  expenses: Expense[];
  adoptions: AdoptionRequest[];
}

export interface NewPetInput {
  hasInterest?: boolean;
  name: string;
  species: PetSpecies;
  breed: string;
  ageMonths: number;
  gender: PetGender;
  city: string;
  shelter: string;
  shelterPhone: string;
  description: string;
  character: string[];
  vaccinated: boolean;
  sterilized: boolean;
  photos: string[];
  goalAmount: number;
}

export interface NewDonationInput {
  amount: number;
  donorName: string;
  comment: string;
  category: DonationCategory;
  petId?: string;
  petName?: string;
}

export interface NewAdoptionInput {
  petId: string;
  petName: string;
  applicantName: string;
  contact: string;
  comment: string;
}

export interface NewExpenseInput {
  title: string;
  category: 'food' | 'vet' | 'shelter';
  amount: number;
  shelter: string;
  note: string;
}
