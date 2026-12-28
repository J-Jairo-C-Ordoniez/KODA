interface AccountSectionHeaderProps {
  title: string;
  description: string;
}

export default function AccountSectionHeader({
  title,
  description,
}: AccountSectionHeaderProps) {
  return (
    <header className="pb-2">
      <h3 className="text-[1.7rem] font-semibold leading-[1.08] tracking-[-0.04em] text-primary sm:text-3xl">
        {title}
        <span className="text-foreground/60"> {description}</span>
      </h3>
    </header>
  );
}
