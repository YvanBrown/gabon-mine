import { Product } from '@/types/product';

interface ProductTagProps {
  product: Product;
}

export const ProductTag = ({ product }: ProductTagProps) => (
  <span
    className="inline-block rounded-full px-3 py-1 text-xs font-semibold mr-2 mb-2 border"
    style={{ backgroundColor: product.color + '20', color: product.color, borderColor: product.color + '50' }}
  >
    {product.name}
  </span>
);
