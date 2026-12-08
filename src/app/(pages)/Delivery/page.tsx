'use client';

import DeliveryView from "@/app/views/DeliveryView";

// A página em si não recebe props: o App Router do Next só aceita
// { params, searchParams }. A lógica fica em app/views/DeliveryView.
export default function DeliveryPage() {
    return <DeliveryView />;
}
