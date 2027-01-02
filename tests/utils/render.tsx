import type { ReactElement } from "react";
import { render, type RenderOptions } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

export function renderWithUser(
  ui: ReactElement,
  options?: RenderOptions,
) {
  return {
    user: userEvent.setup(),
    ...render(ui, options),
  };
}

export * from "@testing-library/react";
export { userEvent };
