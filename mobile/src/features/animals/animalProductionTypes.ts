export type AnimalProductionType = "MILK" | "EGGS" | "WOOL" | "MEAT" | "OTHER";

export type AnimalProductionRequest = {
  metricType: AnimalProductionType;
  quantity: number;
  unit: string;
  eventDate: string;
  subdivisionId?: string;
  notes?: string;
};

export type AnimalProductionUpdateRequest = {
  id: string;
  metricType?: AnimalProductionType;
  quantity?: number;
  unit?: string;
  eventDate?: string;
  subdivisionId?: string;
  notes?: string | null;
};
