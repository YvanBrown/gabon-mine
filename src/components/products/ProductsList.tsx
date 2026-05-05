import { Product } from '@/types/product';
import { ProductTag } from './ProductTag';

interface ProductsListProps {
  data: Product[];
}

export const ProductsList = ({ data }: ProductsListProps) => (
  <div className="flex flex-wrap gap-2">
    {data.map((product) => (
      <ProductTag key={product.id} product={product} />
    ))}
  </div>
);
