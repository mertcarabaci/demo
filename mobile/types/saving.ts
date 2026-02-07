export interface Saving {
  id: string;
  wishItemId: string;
  userId: string;
  amount: number;
  note: string;
  savedAt: string;
  createdAt: string;
}

export interface CreateSavingInput {
  amount: number;
  note?: string;
  savedAt?: string;
}
