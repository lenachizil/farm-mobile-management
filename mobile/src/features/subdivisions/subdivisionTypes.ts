export type SubdivisionType =
  | "FIELD"
  | "BARN"
  | "WAREHOUSE"
  | "GREENHOUSE"
  | "OTHER";

export type SubdivisionResponse = {
  id: string;
  farmId: string;
  name: string;
  type: SubdivisionType;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

export type CreateSubdivisionRequest = {
  name: string;
  type: SubdivisionType;
};

export type UpdateSubdivisionRequest = {
  id: string;
  name?: string;
  type?: SubdivisionType;
  isActive?: boolean;
};

export type GetMySubdivisionsParams = {
  activeOnly?: boolean;
};