export interface Room {
  id: number;
  title: string;
  address: string;
  monthlyPrice: number;
  isAvailable: boolean;
  landlordId: number;
}