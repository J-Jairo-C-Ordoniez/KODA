import { useRef, useEffect } from "react";
import Link from "next/link";
import Button from "@/shared/components/Button";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

export default function Menu({ navLinks, setIsMenuOpen, isOpen }: { navLinks: { name: string; href: string }[]; setIsMenuOpen: (open: boolean) => void; isOpen: boolean }) {
    const menuRef = useRef<HTMLDivElement>(null);
    const tl = useRef<gsap.core.Timeline | null>(null);

    useGSAP(() => {
        gsap.set(menuRef.current, { autoAlpha: 0 });
        
        tl.current = gsap.timeline({ paused: true, defaults: { ease: "power3.inOut" } })
            .to(menuRef.current, { autoAlpha: 1, duration: 0.4 })
            .fromTo(".menu-link", { y: 20, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.4, stagger: 0.04 }, "-=0.2")
            .fromTo(".menu-action", { y: 20, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.4, stagger: 0.1 }, "-=0.2");
            
    }, { scope: menuRef });

    useEffect(() => {
        if (isOpen) {
            tl.current?.play();
        } else {
            tl.current?.reverse();
        }
    }, [isOpen]);

    const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
        if (href.startsWith('#')) {
            e.preventDefault();
            setIsMenuOpen(false);
            
            setTimeout(() => {
                const element = document.querySelector(href);
                if (element) {
                    element.scrollIntoView({ behavior: 'smooth' });
                    window.history.pushState(null, '', href);
                }
            }, 400);
        } else {
            setIsMenuOpen(false);
        }
    };

    return (
        <div
            ref={menuRef}
            className="fixed inset-0 overflow-y-auto overscroll-contain bg-background/95 backdrop-blur-xl pt-24 sm:pt-28 md:pt-32"
        >
            <nav
                className="max-w-4xl mx-auto flex min-h-[calc(100vh-8rem)] flex-col justify-between px-6 pb-10 sm:px-10 sm:pb-12 lg:px-16"
                aria-label="Navegación principal"
            >
                <div className="flex flex-col gap-2 w-full py-4">
                    {navLinks.map((link) => (
                        <div key={link.name} className="menu-link invisible">
                            <Link
                                href={link.href}
                                onClick={(e) => handleLinkClick(e, link.href)}
                                className="group flex items-center w-fit rounded-full px-6 py-3.5 text-primary/80 hover:text-primary hover:bg-primary/10 transition-colors duration-200 outline-none focus-visible:ring-2 focus-visible:ring-accent"
                            >
                                <span className="text-xl sm:text-2xl md:text-3xl font-bold tracking-tight leading-tight">
                                    {link.name}
                                </span>
                            </Link>
                        </div>
                    ))}
                </div>

                <div className="mt-auto border-t border-primary/10 pt-8 sm:pt-10 flex flex-col sm:flex-row items-center gap-3 sm:gap-4 w-full">
                    <div className="menu-action invisible w-full sm:w-auto">
                        <Button
                            href="/auth/login"
                            variant="outline"
                            shape="pill"
                            size="xl"
                            fullWidth
                            className="sm:w-auto"
                            onClick={() => setIsMenuOpen(false)}
                        >
                            Iniciar Sesión
                        </Button>
                    </div>

                    <div className="menu-action invisible w-full sm:w-auto">
                        <Button
                            href="/auth/register"
                            variant="dark"
                            shape="pill"
                            size="xl"
                            fullWidth
                            className="sm:w-auto"
                            onClick={() => setIsMenuOpen(false)}
                        >
                            Comenzar
                        </Button>
                    </div>
                </div>
            </nav>
        </div>
    );
}