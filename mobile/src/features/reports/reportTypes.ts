import type {
  AnimalProductionType,
  AnimalSpecies,
} from "../animals/animalTypes";
import type {
  ResourceCategory,
  ResourceMovementType,
} from "../resources/resourceTypes";

export type ReportType = "CROPS" | "ANIMALS" | "RESOURCES";

export type ReportPeriod = {
  from: string;
  to: string;
};

export type QueryCropsProductionReportParams = {
  fromDate: string;
  toDate: string;
  cropId?: string;
};

export type QueryAnimalsProductionReportParams = {
  fromDate: string;
  toDate: string;
  species?: AnimalSpecies;
  subdivisionId?: string;
  animalId?: string;
};

export type QueryResourcesMovementReportParams = {
  fromDate: string;
  toDate: string;
  resourceId?: string;
  movementType?: ResourceMovementType;
};

export type ReportSubdivisionSummary = {
  id: string;
  name: string;
};

export type CropProductionReportItem = {
  cropId: string;
  cropName: string | null;
  cropVariety: string | null;
  unit: string | null;
  subdivision: ReportSubdivisionSummary | null;
  totalQuantity: number;
  entriesCount: number;
};

export type CropProductionReportResponse = {
  period: ReportPeriod;
  filters: {
    cropId: string | null;
  };
  totals: {
    totalEntries: number;
  };
  totalsByUnit: Array<{
    unit: string;
    totalQuantity: number;
    totalEntries: number;
  }>;
  items: CropProductionReportItem[];
  rawEntries: Array<{
    id: string;
    cropId: string;
    quantity: number;
    harvestDate: string;
    notes: string | null;
    crop: {
      id: string;
      name: string;
      variety: string | null;
      unit: string;
      subdivision: ReportSubdivisionSummary | null;
    };
  }>;
};

export type AnimalProductionReportItem = {
  animalId: string;
  animalCode: string | null;
  animalName: string | null;
  species: AnimalSpecies | null;
  subdivision: ReportSubdivisionSummary | null;
  metricType: AnimalProductionType;
  unit: string;
  totalQuantity: number;
  entriesCount: number;
};

export type AnimalProductionMetricSummary = {
  metricType: AnimalProductionType;
  unit: string;
  totalQuantity: number;
};

export type AnimalProductionReportResponse = {
  period: ReportPeriod;
  filters: {
    species: AnimalSpecies | null;
    subdivisionId: string | null;
    animalId: string | null;
  };
  totalsByMetric: AnimalProductionMetricSummary[];
  items: AnimalProductionReportItem[];
  rawEntries: Array<{
    id: string;
    animalId: string;
    metricType: AnimalProductionType;
    quantity: number;
    unit: string;
    eventDate: string;
    notes: string | null;
    animal: {
      id: string;
      code: string;
      name: string | null;
      species: AnimalSpecies;
      subdivision: ReportSubdivisionSummary | null;
    };
  }>;
};

export type ResourceMovementReportItem = {
  resourceId: string;
  resourceName: string | null;
  category: ResourceCategory | null;
  unit: string | null;
  subdivision: ReportSubdivisionSummary | null;
  movementType: ResourceMovementType;
  totalQuantity: number;
  entriesCount: number;
};

export type ResourceMovementTypeSummary = {
  type: ResourceMovementType;
  totalEntries: number;
  totalsByUnit: Array<{
    unit: string;
    totalQuantity: number;
    totalEntries: number;
  }>;
};

export type ResourceMovementReportResponse = {
  period: ReportPeriod;
  filters: {
    resourceId: string | null;
    movementType: ResourceMovementType | null;
  };
  totals: {
    totalEntries: number;
  };
  totalsByUnit: Array<{
    unit: string;
    totalQuantity: number;
    totalEntries: number;
  }>;
  totalsByType: ResourceMovementTypeSummary[];
  items: ResourceMovementReportItem[];
  rawEntries: Array<{
    id: string;
    resourceId: string;
    type: ResourceMovementType;
    quantity: number;
    createdAt: string;
    reason: string | null;
    notes: string | null;
    resource: {
      id: string;
      name: string;
      category: ResourceCategory;
      unit: string;
      subdivision: ReportSubdivisionSummary | null;
    };
  }>;
};
