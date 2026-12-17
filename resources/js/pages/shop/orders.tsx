import { Link } from '@inertiajs/react';
import * as routes from '@/routes/shop/orders';
import { Page, money, statuses, type Order } from '@/components/shop/common';
export default function Orders({ orders }: { orders: Order[] }) {
    return (
        <Page title="Đơn hàng của tôi">
            {orders.length ? (
                <div className="divide-y divide-[#dedfd3]">
                    {orders.map((order) => (
                        <Link
                            key={order.id}
                            href={routes.show(order.id)}
                            className="flex flex-wrap justify-between gap-4 py-5"
                        >
                            <span>Đơn hàng #{order.id}</span>
                            <span>
                                {statuses[order.status] ?? order.status}
                            </span>
                            <span>{money(order.total)}</span>
                        </Link>
                    ))}
                </div>
            ) : (
                <p className="py-8 text-sm text-[#788573]">
                    Bạn chưa có đơn hàng nào.
                </p>
            )}
        </Page>
    );
}
