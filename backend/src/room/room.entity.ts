export interface Room {
  id: number;
  title: string;
  address: string;
  monthlyPrice: number;
  isAvailable: boolean;
  landlordId: number; // fixed to 1 until login exists (week 8)
}