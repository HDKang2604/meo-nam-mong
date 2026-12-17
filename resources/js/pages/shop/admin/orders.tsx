import { Link } from '@inertiajs/react';
import * as routes from '@/routes/admin/orders';
import {
    Page,
    AdminNav,
    money,
    statuses,
    type Order,
} from '@/components/shop/common';
export default function AdminOrders({ orders }: { orders: Order[] }) {
    return (
        <Page title="Quản lý đơn hàng">
            <AdminNav />
            <div className="divide-y divide-[#dedfd3]">
                {orders.map((order) => (
                    <Link
                        key={order.id}
                        href={routes.show(order.id)}
                        className="flex flex-wrap justify-between gap-4 py-5 text-sm"
                    >
                        <span>
                            #{order.id} · {order.recipient_name}
                        </span>
                        <span>{statuses[order.status] ?? order.status}</span>
                        <span>{money(order.total)}</span>
                    </Link>
                ))}
            </div>
            {!orders.length && (
                <p className="py-10 text-sm">Chưa có đơn hàng.</p>
            )}
        </Page>
    );
}
