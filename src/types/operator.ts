export interface Operator {
  id: string;
  name: string;
  permits: string[]; // permit ids
  products: string[]; // product ids
  contact?: {
    email?: string;
    phone?: string;
  };
}
