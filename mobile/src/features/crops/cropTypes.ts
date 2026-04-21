export type CropStatus = "ACTIVE" | "HARVESTED" | "FAILED" | "ARCHIVED";

export type CropLogType =
  | "PLANTING"
  | "IRRIGATION"
  | "FERTILIZATION"
  | "SPRAYING"
  | "INSPECTION"
  | "HARVEST_NOTE"
  | "NOTE"
  | "OTHER";

export type CropSummary = {
  id: string;
  farmId: string;
  subdivisionId: string;
  name: string;
  variety?: string | null;
  seasonYear: number;
  plantedAt: string;
  expectedHarvestStart?: string | null;
  expectedHarvestEnd?: string | null;
  actualHarvestEnd?: string | null;
  area: number;
  areaUnit: string;
  unit: string;
  status: CropStatus;
  notes?: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  subdivision?: {
    id: string;
    name: string;
    type?: string;
  };
  _count?: {
    harvestEntries: number;
    logs: number;
  };
};

export type CropDetails = CropSummary & {
  totalHarvestQuantity?: number;
};

export type CropLog = {
  id: string;
  cropId: string;
  type: CropLogType;
  title: string;
  description?: string | null;
  eventDate: string;
  numericValue?: number | null;
  unit?: string | null;
  createdById: string;
  createdAt: string;
  updatedAt: string;
  createdBy?: {
    id: string;
    firstName: string;
    lastName: string;
  };
};

export type HarvestEntry = {
  id: string;
  cropId: string;
  quantity: number;
  harvestDate: string;
  qualityGrade?: string | null;
  notes?: string | null;
  createdById: string;
  createdAt: string;
  updatedAt: string;
  createdBy?: {
    id: string;
    firstName: string;
    lastName: string;
  };
};

export type QueryCropsParams = {
  subdivisionId?: string;
  status?: CropStatus;
  seasonYear?: number;
  isActive?: boolean;
};

export type QueryCropLogsParams = {
  type?: CropLogType;
  sortAsc?: boolean;
};

export type QueryHarvestEntriesParams = {
  sortAsc?: boolean;
};

export type CreateCropPayload = {
  subdivisionId: string;
  name: string;
  variety?: string;
  seasonYear: number;
  plantedAt: string;
  expectedHarvestStart?: string;
  expectedHarvestEnd?: string;
  actualHarvestEnd?: string;
  area: number;
  areaUnit: string;
  unit: string;
  notes?: string;
};

export type UpdateCropPayload = Partial<CreateCropPayload> & {
  status?: CropStatus;
};

export type CreateCropLogPayload = {
  type: CropLogType;
  title: string;
  description?: string;
  eventDate: string;
  numericValue?: number;
  unit?: string;
  clientOperationId?: string;
};

export type UpdateCropLogPayload = Partial<CreateCropLogPayload>;

export type CreateHarvestEntryPayload = {
  quantity: number;
  harvestDate: string;
  qualityGrade?: string;
  notes?: string;
  clientOperationId?: string;
};

export type UpdateHarvestEntryPayload = Partial<CreateHarvestEntryPayload>;