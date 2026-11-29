import Hero from '@/features/landing/components/Main/sections/Hero';
import Gallery from '@/features/landing/components/Main/sections/Gallery';
import Problem from '@/features/landing/components/Main/sections/Problem';
import Header from '@/features/landing/components/Header/Header';
import Migration from '@/features/landing/components/Main/sections/Migration';
import Features from '@/features/landing/components/Main/sections/Features';
import Plans from '@/features/landing/components/Main/sections/Plans';

export default function Main() {
    return (
        <main className="grow">
            <Hero />
            <Gallery />
            <Header />
            <Problem />
            <Migration />
            <Features />
            <Plans />
        </main>
    );
}
