export type FarmResponse = {
  id: string;
  ownerId: string;
  name: string;
  address: string;
  areaHa: number | null;
  description: string | null;
  createdAt: string;
  updatedAt: string;
};

export type CreateFarmRequest = {
  name: string;
  address: string;
  areaHa?: number;
  description?: string;
};

export type UpdateFarmRequest = {
  name?: string;
  address?: string;
  areaHa?: number;
  description?: string;
};