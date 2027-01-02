import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "../utils/render";
import { LandingPlansProvider } from "@/features/landing/context/LandingPlansContext";
import Header from "@/features/landing/components/Header/Header";
import Menu from "@/features/landing/components/Header/ui/Menu";

vi.mock("@gsap/react", () => ({
  useGSAP: () => {},
}));

vi.mock("gsap", () => ({
  default: {
    registerPlugin: vi.fn(),
    set: vi.fn(),
    timeline: vi.fn(() => ({
      to: vi.fn().mockReturnThis(),
      fromTo: vi.fn().mockReturnThis(),
      play: vi.fn(),
      reverse: vi.fn(),
      kill: vi.fn(),
    })),
  },
  gsap: {
    registerPlugin: vi.fn(),
    set: vi.fn(),
    timeline: vi.fn(() => ({
      to: vi.fn().mockReturnThis(),
      fromTo: vi.fn().mockReturnThis(),
      play: vi.fn(),
      reverse: vi.fn(),
      kill: vi.fn(),
    })),
  },
}));

describe("Header y Menu — interacciones funcionales de navegación móvil", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    document.body.style.overflow = "";
  });

  afterEach(() => {
    vi.useRealTimers();
    document.body.style.overflow = "";
  });

  it("abre y cierra el menú móvil con el botón y actualiza ARIA", () => {
    const { container } = render(
      <LandingPlansProvider>
        <Header />
      </LandingPlansProvider>,
    );

    const toggleButton = screen.getByRole("button", {
      name: "Abrir menú de navegación",
    });
    const mobileMenu = container.querySelector("#mobile-menu");

    expect(toggleButton).toHaveAttribute("aria-expanded", "false");
    expect(mobileMenu).toHaveAttribute("aria-hidden", "true");

    fireEvent.click(toggleButton);

    expect(toggleButton).toHaveAttribute("aria-expanded", "true");
    expect(toggleButton).toHaveAttribute("aria-label", "Cerrar menú de navegación");
    expect(mobileMenu).toHaveAttribute("aria-hidden", "false");

    fireEvent.click(toggleButton);

    expect(toggleButton).toHaveAttribute("aria-expanded", "false");
    expect(toggleButton).toHaveAttribute("aria-label", "Abrir menú de navegación");
    expect(mobileMenu).toHaveAttribute("aria-hidden", "true");
  });

  it("cierra el menú móvil al presionar la tecla Escape", () => {
    const { container } = render(
      <LandingPlansProvider>
        <Header />
      </LandingPlansProvider>,
    );

    const toggleButton = screen.getByRole("button", {
      name: "Abrir menú de navegación",
    });
    fireEvent.click(toggleButton);
    expect(toggleButton).toHaveAttribute("aria-expanded", "true");

    fireEvent.keyDown(window, { key: "Escape" });

    expect(toggleButton).toHaveAttribute("aria-expanded", "false");
    expect(container.querySelector("#mobile-menu")).toHaveAttribute("aria-hidden", "true");
  });

  it("cierra el menú, desplaza a la sección y actualiza history al hacer clic en un enlace ancla", () => {
    vi.useFakeTimers();
    const setIsMenuOpen = vi.fn();
    const targetSection = document.createElement("section");
    targetSection.id = "plans";
    targetSection.scrollIntoView = vi.fn();
    document.body.appendChild(targetSection);

    const pushStateSpy = vi.spyOn(window.history, "pushState").mockImplementation(() => {});

    render(
      <Menu
        navLinks={[
          { name: "Planes", href: "#plans" },
          { name: "Entrar", href: "/auth/login" },
        ]}
        setIsMenuOpen={setIsMenuOpen}
        isOpen={true}
      />,
    );

    fireEvent.click(screen.getByRole("link", { name: "Planes" }));

    expect(setIsMenuOpen).toHaveBeenCalledWith(false);
    vi.advanceTimersByTime(400);

    expect(targetSection.scrollIntoView).toHaveBeenCalledWith({ behavior: "smooth" });
    expect(pushStateSpy).toHaveBeenCalledWith(null, "", "#plans");

    pushStateSpy.mockRestore();
    targetSection.remove();
  });

  it("cierra el menú sin scrollIntoView ni pushState al hacer clic en una ruta interna", () => {
    vi.useFakeTimers();
    const setIsMenuOpen = vi.fn();
    const pushStateSpy = vi.spyOn(window.history, "pushState").mockImplementation(() => {});

    render(
      <Menu
        navLinks={[{ name: "Entrar", href: "/auth/login" }]}
        setIsMenuOpen={setIsMenuOpen}
        isOpen={true}
      />,
    );

    fireEvent.click(screen.getByRole("link", { name: "Entrar" }));
    vi.advanceTimersByTime(400);

    expect(setIsMenuOpen).toHaveBeenCalledWith(false);
    expect(pushStateSpy).not.toHaveBeenCalled();

    pushStateSpy.mockRestore();
  });
});
