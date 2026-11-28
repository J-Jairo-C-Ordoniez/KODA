import { ArrowClockwiseIcon, CheckIcon, CurrencyDollarIcon, PackageIcon, ShoppingBagIcon, UserIcon } from '@phosphor-icons/react';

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
        case "sales":
            return (
                <div className="relative flex h-full w-full flex-col items-center justify-center gap-4" aria-hidden="true">
                    <div className="sale-item flex w-56 items-center gap-4 rounded-3xl border border-primary/10 bg-primary/5 p-5 shadow-sm">
                        <span className="grid h-12 w-12 place-items-center rounded-2xl bg-primary text-background"><ShoppingBagIcon size={25} weight="regular" /></span>
                        <span className="h-2 flex-1 rounded-full bg-primary/25" />
                    </div>
                    <div className="sale-item flex w-56 items-center justify-between rounded-3xl border border-primary/10 bg-background px-5 py-4 shadow-sm">
                        <span className="h-2 w-20 rounded-full bg-primary/25" />
                        <CheckIcon size={23} className="text-success" weight="bold" />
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
        case "sync":
            return (
                <div className="relative flex h-full w-full items-center justify-center gap-4" aria-hidden="true">
                    <div className="sync-item grid h-25 w-25 place-items-center rounded-3xl border border-primary/10 bg-primary/5"><PackageIcon size={37} className="text-primary" /></div>
                    <ArrowClockwiseIcon className="sync-item text-primary/55" size={31} weight="regular" />
                    <div className="sync-item grid h-25 w-25 place-items-center rounded-3xl bg-primary text-background shadow-sm"><CheckIcon size={34} weight="bold" /></div>
                </div>
            );
        case "team":
            return (
                <div className="relative flex h-full w-full items-center justify-center" aria-hidden="true">
                    <div className="flex -space-x-3">
                        {["bg-primary/20", "bg-primary", "bg-primary/55"].map((color, index) => (
                            <div key={index} className={`team-item grid h-24 w-24 place-items-center rounded-full border-4 border-background ${color} ${index === 1 ? "text-background" : "text-primary"}`}>
                                <UserIcon size={34} weight="regular" />
                            </div>
                        ))}
                    </div>
                </div>
            );
        default: return null;
    }
}
