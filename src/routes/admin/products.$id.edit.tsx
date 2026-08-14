import { createFileRoute, Link, notFound } from '@tanstack/react-router';
import { ProductEditForm } from '@/components/admin/ProductEditForm';
import { useProduct, useProducts } from '@/hooks/useProducts';
import { fetchProductByIdServer, fetchProductsServer } from '@/server/products';

export const Route = createFileRoute('/admin/products/$id/edit')({
  loader: async ({ params, context }) => {
    const [product, productsResult] = await Promise.all([
      context.queryClient.ensureQueryData({
        queryKey: ['product', params.id],
        queryFn: () => fetchProductByIdServer({ data: params.id }),
      }),
      context.queryClient.ensureQueryData({
        queryKey: ['products', { includeMetadata: true, inStockOnly: false }],
        queryFn: () => fetchProductsServer({ data: { includeMetadata: true } }),
      }),
    ]);

    if (!product) {
      throw notFound();
    }

    return { product, metadata: productsResult.metadata };
  },
  component: ProductEditPageRoute,
});

function ProductEditPageRoute() {
  const { id } = Route.useParams();
  const loaderData = Route.useLoaderData();
  const { product, loading: isLoading, error } = useProduct({ id });
  const { metadata } = useProducts({ includeMetadata: true });

  const activeProduct = product ?? loaderData.product;
  const activeMetadata = metadata ?? loaderData.metadata;

  if (isLoading && !activeProduct) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  if (error || !activeProduct) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Product Not Found</h2>
        <p className="text-gray-600 mb-6">
          {error || "The product you're trying to edit doesn't exist."}
        </p>
        <Link
          to="/"
          className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors inline-block"
        >
          Back to Products
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Edit Product</h2>
          <Link to="/" className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors">
            ← Back to Products
          </Link>
        </div>

        <ProductEditForm product={activeProduct} metadata={activeMetadata} />
      </div>
    </div>
  );
}
