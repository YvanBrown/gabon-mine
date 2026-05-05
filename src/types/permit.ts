export interface Permit {
  id: string;
  surface: number; // km²
  location: string;
  products: string[]; // product ids
  operator: string; // operator id
}
