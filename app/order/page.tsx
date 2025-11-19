// app/order/page.tsx

import OrderFormClient from './OrderFormClient';

type OrderPageProps = {
  searchParams?: Record<string, string | string[] | undefined>;
};

function getParam(
  params: Record<string, string | string[] | undefined> | undefined,
  key: string
): string | undefined {
  if (!params) return undefined;
  const value = params[key];
  if (Array.isArray(value)) return value[0];
  return value ?? undefined;
}

export default function OrderPage({ searchParams }: OrderPageProps) {
  const rawProduct =
    getParam(searchParams, 'product') ?? getParam(searchParams, 'product_name');

  const productName = rawProduct ?? '';
  const productType = getParam(searchParams, 'product_type') ?? '';

  return (
    <OrderFormClient
      initialProductName={productName}
      initialProductType={productType}
    />
  );
}
