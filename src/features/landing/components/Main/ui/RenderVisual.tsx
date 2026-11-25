import { PackageIcon, CurrencyDollarIcon } from '@phosphor-icons/react';

export default function RenderVisual({ id }: { id: string }) {
    switch (id) {
        case "inventory":
            return (
                <div
                    className="relative flex flex-col items-center justify-center gap-3 h-full w-full"
                    aria-hidden="true"
                >
                    <div className="gallery-animation box-item flex h-24 w-24 items-center justify-center rounded-3xl border border-primary/15 bg-primary/8 shadow-sm">
                        <PackageIcon
                            size={42}
                            className="text-primary"
                        />
                    </div>
                    <div className="flex gap-4">
                        <div className="gallery-animation box-item h-20 w-20 rounded-3xl border border-primary/10 bg-primary/5" />
                        <div className="gallery-animation box-item h-20 w-20 rounded-3xl border border-primary/10 bg-primary/5" />
                    </div>
                </div>
            );
        case "credit":
            return (
                <div
                    className="relative flex flex-col items-center justify-center h-full w-full"
                    aria-hidden="true"
                >
                    <div className="gallery-animation coin-item absolute top-12 text-amber-600 drop-shadow-sm">
                        <CurrencyDollarIcon
                            size={68}
                            weight="fill"
                        />
                    </div>
                    <div className="mt-28 flex h-20 w-36 items-end justify-center rounded-b-3xl border border-primary/15 bg-primary/5 pb-4">
                        <div className="h-2 w-20 rounded-full bg-primary/25" />
                    </div>
                </div>
            );
        case "whatsapp":
            return (
                <div
                    className="relative flex h-full w-full flex-col items-center justify-center gap-7 px-6"
                    aria-hidden="true"
                >
                    <div className="gallery-animation chat-bubble w-fit rounded-2xl rounded-bl-sm border border-primary/15 bg-primary/8 px-6 py-4 text-base font-semibold text-primary shadow-sm sm:text-lg">
                        ¿Tienen la talla M?
                    </div>
                    <div className="gallery-animation chat-bubble w-fit rounded-2xl rounded-br-sm border border-emerald-500/20 bg-emerald-500/15 px-6 py-4 text-base font-semibold text-emerald-700 shadow-sm sm:text-lg">
                        ¡Sí! Te aparto una
                    </div>
                </div>
            );
        case "metrics":
            return (
                <div
                    className="relative flex items-end justify-center gap-4 h-full w-full pb-0 md:pb-12"
                    aria-hidden="true"
                >
                    <div className="gallery-animation chart-bar h-20 w-12 rounded-t-2xl bg-primary/15" />
                    <div className="gallery-animation chart-bar h-34 w-12 rounded-t-2xl bg-primary/35" />
                    <div className="gallery-animation chart-bar h-46 w-12 rounded-t-2xl bg-primary shadow-sm" />
                </div>
            );
        default: return null;
    }
}
