export type Priority = 'low' | 'medium' | 'high' | 'critical';

export interface WishItem {
  id: string;
  userId: string;
  name: string;
  price: number;
  imageUrl: string;
  priority: Priority;
  totalSaved: number;
  isAchieved: boolean;
  progressPercent: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateWishItemInput {
  name: string;
  price: number;
  imageUrl: string;
  priority: Priority;
}

export interface UpdateWishItemInput {
  name: string;
  price: number;
  imageUrl: string;
  priority: Priority;
}
