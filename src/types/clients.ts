export interface Client {
  id: string;
  fullName: string;
  phone: string;
  address: string;
  balance: number;
  debt: number;
  contractsCount: number;
  createdAt: string;
}

export interface ClientPayload {
  fullName: string;
  phone: string;
  address: string;
  balance: number;
  debt: number;
  contractsCount: number;
}
