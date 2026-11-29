import Hero from '@/features/landing/components/Main/sections/Hero';
import Gallery from '@/features/landing/components/Main/sections/Gallery';
import Problem from '@/features/landing/components/Main/sections/Problem';
import Onboarding from '@/features/landing/components/Main/sections/Onboarding';
import SaleFlow from '@/features/landing/components/Main/sections/SaleFlow';
import Clarity from '@/features/landing/components/Main/sections/Clarity';
import Autonomy from '@/features/landing/components/Main/sections/Autonomy';
import Header from '@/features/landing/components/Header/Header';
import Plans from '@/features/landing/components/Main/sections/Plans';

export default function Main() {
    return (
        <main className="grow">
            <Hero />
            <Gallery />
            <Header />
            <Problem />
            <Onboarding />
            <SaleFlow />
            <Clarity />
            <Autonomy />
            <Plans />
        </main>
    );
}
