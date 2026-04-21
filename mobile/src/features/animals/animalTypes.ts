export type AnimalSpecies =
  | "BOVINE"
  | "PORCINE"
  | "OVINE"
  | "CAPRINE"
  | "EQUINE"
  | "POULTRY"
  | "OTHER";

export type AnimalSex = "MALE" | "FEMALE";

export type AnimalStatus = "ACTIVE" | "SOLD" | "DECEASED" | "ARCHIVED";

export type AnimalLogType =
  | "MEDICATION"
  | "PROCEDURE"
  | "VACCINATION"
  | "CHECKUP"
  | "NOTE";

export type AnimalProductionType = "MILK" | "EGGS" | "WOOL" | "MEAT" | "OTHER";

export type SubdivisionResponse = {
  id: string;
  farmId: string;
  name: string;
  type: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

export type AnimalResponse = {
  id: string;
  farmId: string;
  subdivisionId: string;
  code: string;
  name: string | null;
  species: AnimalSpecies;
  breed: string;
  sex: AnimalSex;
  birthDate: string;
  status: AnimalStatus;
  photoUrl: string | null;
  qrCodeValue: string;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
  subdivision: SubdivisionResponse;
};

export type CreatedByUser = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
};

export type AnimalLogResponse = {
  id: string;
  animalId: string;
  type: AnimalLogType;
  title: string;
  description: string | null;
  eventDate: string;
  numericValue: number | null;
  unit: string | null;
  createdById: string;
  createdAt: string;
  updatedAt: string;
  createdBy: CreatedByUser;
};

export type AnimalLogDetailResponse = AnimalLogResponse & {
  animal: Omit<AnimalResponse, "subdivision">;
};

export type AnimalProductionResponse = {
  id: string;
  animalId: string;
  farmId: string;
  subdivisionId: string | null;
  metricType: AnimalProductionType;
  quantity: number;
  unit: string;
  eventDate: string;
  notes: string | null;
  createdById: string;
  createdAt: string;
  updatedAt: string;
  subdivision: SubdivisionResponse | null;
  createdBy: CreatedByUser;
};

export type AnimalProductionDetailResponse = AnimalProductionResponse & {
  animal: AnimalResponse;
};

export type CreateAnimalRequest = {
  code: string;
  name?: string;
  species: AnimalSpecies;
  breed: string;
  sex: AnimalSex;
  birthDate: string;
  subdivisionId: string;
  photoUrl?: string;
  notes?: string;
};

export type UpdateAnimalRequest = {
  id: string;
  code?: string;
  name?: string;
  species?: AnimalSpecies;
  breed?: string;
  sex?: AnimalSex;
  birthDate?: string;
  subdivisionId?: string;
  status?: AnimalStatus;
  photoUrl?: string;
  notes?: string;
};

export type CreateAnimalLogRequest = {
  type: AnimalLogType;
  title: string;
  description?: string;
  eventDate: string;
  numericValue?: number;
  unit?: string;
  clientOperationId?: string;
};

export type UpdateAnimalLogRequest = {
  id: string;
  type?: AnimalLogType;
  title?: string;
  description?: string;
  eventDate?: string;
  numericValue?: number;
  unit?: string;
};

export type QueryAnimalLogsParams = {
  type?: AnimalLogType;
};

export type QueryAnimalProductionsParams = {
  metricType?: AnimalProductionType;
  sortAsc?: boolean;
};

export type CreateAnimalProductionRequest = {
  metricType: AnimalProductionType;
  quantity: number;
  unit: string;
  eventDate: string;
  subdivisionId?: string;
  notes?: string;
  clientOperationId?: string;
};

export type UpdateAnimalProductionRequest = {
  id: string;
  metricType?: AnimalProductionType;
  quantity?: number;
  unit?: string;
  eventDate?: string;
  subdivisionId?: string;
  notes?: string | null;
};
