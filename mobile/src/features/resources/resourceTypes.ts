export type ResourceCategory =
  | "FERTILIZER"
  | "VITAMIN"
  | "FEED"
  | "SEED"
  | "PESTICIDE"
  | "FUEL"
  | "MEDICINE"
  | "OTHER";

export type ResourceMovementType = "IN" | "OUT" | "ADJUSTMENT";

export type ResourceSubdivision = {
  id: string;
  farmId: string;
  name: string;
  type: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

export type ResourceResponse = {
  id: string;
  farmId: string;
  subdivisionId: string | null;
  name: string;
  category: ResourceCategory;
  unit: string;
  currentStock: number;
  minimumStock: number;
  notes: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  subdivision: ResourceSubdivision | null;
};

export type QueryResourcesParams = {
  category?: ResourceCategory;
  isActive?: boolean;
  lowStockOnly?: boolean;
  subdivisionId?: string;
};

export type CreateResourceRequest = {
  name: string;
  category: ResourceCategory;
  unit: string;
  currentStock: number;
  minimumStock: number;
  subdivisionId?: string;
  notes?: string;
};

export type UpdateResourceRequest = {
  id: string;
  name?: string;
  category?: ResourceCategory;
  unit?: string;
  minimumStock?: number;
  subdivisionId?: string | null;
  notes?: string;
};

export type ResourceMovementResponse = {
  id: string;
  resourceId: string;
  subdivisionId: string | null;
  type: ResourceMovementType;
  quantity: number;
  reason: string | null;
  notes: string | null;
  performedById: string;
  createdAt: string;
  performedBy: {
    id: string;
    firstName: string;
    lastName: string;
    role: string;
  };
  subdivision: ResourceSubdivision | null;
};

export type CreateResourceMovementRequest = {
  type: ResourceMovementType;
  quantity: number;
  reason?: string;
  notes?: string;
  subdivisionId?: string;
  clientOperationId?: string;
};

export type QueryResourceMovementsParams = {
  type?: ResourceMovementType;
};

export type ResourceMovementCreateResponse = {
  movement: ResourceMovementResponse;
  resource: ResourceResponse;
};
