type PendingCredentials = {
  email: string;
  password: string;
};

let pendingCredentials: PendingCredentials | null = null;

export function setPendingAuthCredentials(email: string, password: string): void {
  pendingCredentials = {
    email: email.trim().toLowerCase(),
    password,
  };
}

export function consumePendingAuthCredentials(email: string): string | null {
  if (!pendingCredentials) return null;

  const normalized = email.trim().toLowerCase();
  const matchedPassword =
    pendingCredentials.email === normalized ? pendingCredentials.password : null;

  pendingCredentials = null;
  return matchedPassword;
}
