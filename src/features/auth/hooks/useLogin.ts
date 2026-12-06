"use client";

import { useCallback, useReducer } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";

import {
  loginSchema,
  type LoginFormValues,
} from "@/features/auth/schemas/auth.schemas";
import { isClientOffline } from "@/shared/utils/network";

export type LoginField = keyof LoginFormValues;

export type LoginFieldErrors = Partial<Record<LoginField, string>>;

type State = {
  formData: LoginFormValues;
  fieldErrors: LoginFieldErrors;
  isLoading: boolean;
  error: string | null;
  needsEmailVerification: boolean;
};

type Action =
  | { type: "UPDATE_FIELD"; field: LoginField; value: string }
  | { type: "SET_FIELD_ERROR"; field: LoginField; message?: string }
  | { type: "SET_FIELD_ERRORS"; errors: LoginFieldErrors }
  | { type: "LOGIN_START" }
  | { type: "LOGIN_SUCCESS" }
  | { type: "LOGIN_ERROR"; payload: string; needsEmailVerification?: boolean };

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "UPDATE_FIELD": {
      const nextFieldErrors = { ...state.fieldErrors };
      delete nextFieldErrors[action.field];
      return {
        ...state,
        formData: { ...state.formData, [action.field]: action.value },
        fieldErrors: nextFieldErrors,
        error: null,
        needsEmailVerification: false,
      };
    }
    case "SET_FIELD_ERROR": {
      const nextFieldErrors = { ...state.fieldErrors };
      if (action.message) {
        nextFieldErrors[action.field] = action.message;
      } else {
        delete nextFieldErrors[action.field];
      }
      return { ...state, fieldErrors: nextFieldErrors };
    }
    case "SET_FIELD_ERRORS":
      return {
        ...state,
        fieldErrors: action.errors,
        error: null,
        needsEmailVerification: false,
      };
    case "LOGIN_START":
      return {
        ...state,
        isLoading: true,
        error: null,
        needsEmailVerification: false,
      };
    case "LOGIN_SUCCESS":
      return {
        ...state,
        isLoading: false,
        error: null,
        needsEmailVerification: false,
      };
    case "LOGIN_ERROR":
      return {
        ...state,
        isLoading: false,
        error: action.payload,
        needsEmailVerification: Boolean(action.needsEmailVerification),
      };
    default:
      return state;
  }
}

export default function useLogin() {
  const router = useRouter();

  const [state, dispatch] = useReducer(reducer, {
    formData: { email: "", password: "" },
    fieldErrors: {},
    isLoading: false,
    error: null,
    needsEmailVerification: false,
  });

  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const field = e.target.name as LoginField;
    if (field !== "email" && field !== "password") return;

    dispatch({
      type: "UPDATE_FIELD",
      field,
      value: e.target.value,
    });
  }, []);

  const handleBlur = useCallback(
    (e: React.FocusEvent<HTMLInputElement>) => {
      const field = e.target.name as LoginField;
      if (field !== "email" && field !== "password") return;
      if (!e.target.value) return;

      const parsed = loginSchema.shape[field].safeParse(e.target.value);
      dispatch({
        type: "SET_FIELD_ERROR",
        field,
        message: parsed.success ? undefined : parsed.error.issues[0]?.message,
      });
    },
    []
  );

  const loginUser = useCallback(
    async (e: React.SyntheticEvent<HTMLFormElement>) => {
      e.preventDefault();
      if (state.isLoading) return;

      const parsed = loginSchema.safeParse(state.formData);
      if (!parsed.success) {
        const errors: LoginFieldErrors = {};
        for (const issue of parsed.error.issues) {
          const field = issue.path[0] as LoginField | undefined;
          if (field && !errors[field]) {
            errors[field] = issue.message;
          }
        }
        dispatch({ type: "SET_FIELD_ERRORS", errors });
        return;
      }

      if (isClientOffline()) {
        dispatch({
          type: "LOGIN_ERROR",
          payload: "Sin conexión a internet. Verifica tu red e intenta de nuevo.",
        });
        return;
      }

      dispatch({ type: "LOGIN_START" });

      try {
        const result = await signIn("credentials", {
          redirect: false,
          email: parsed.data.email,
          password: parsed.data.password,
        });

        if (!result || result.error || !result.ok) {
          const errorMessages: Record<string, string> = {
            CredentialsSignin: "Credenciales inválidas. Por favor intenta de nuevo.",
            EMAIL_NOT_VERIFIED:
              "Debes verificar tu correo electrónico antes de iniciar sesión.",
            TENANT_SUSPENDED:
              "Tu tienda se encuentra suspendida temporalmente. Comunícate con soporte para reactivar el acceso.",
            AUTH_RATE_LIMITED:
              "Demasiados intentos fallidos. Por seguridad, espera unos minutos antes de volver a intentar.",
            AUTH_SERVICE_UNAVAILABLE:
              "El servicio no está disponible temporalmente. Por favor intenta de nuevo en unos minutos.",
            AUTH_INTERNAL_ERROR:
              "Ocurrió un error inesperado al iniciar sesión. Por favor intenta de nuevo.",
            Configuration:
              "El servicio no está disponible temporalmente. Por favor intenta de nuevo en unos minutos.",
          };

          const message = result?.error
            ? (errorMessages[result.error] ??
              "No pudimos iniciar sesión. Por favor intenta de nuevo.")
            : "No fue posible iniciar sesión. Por favor intenta de nuevo.";

          dispatch({
            type: "LOGIN_ERROR",
            payload: message,
            needsEmailVerification: result?.error === "EMAIL_NOT_VERIFIED",
          });
          return;
        }

        dispatch({ type: "LOGIN_SUCCESS" });
        router.replace("/dashboard");
        router.refresh();
      } catch {
        dispatch({
          type: "LOGIN_ERROR",
          payload: "No pudimos conectarnos con el servicio de inicio de sesión. Intenta de nuevo.",
        });
      }
    },
    [state.formData, state.isLoading, router]
  );

  return {
    formData: state.formData,
    fieldErrors: state.fieldErrors,
    loading: state.isLoading,
    error: state.error,
    needsEmailVerification: state.needsEmailVerification,
    handleChange,
    handleBlur,
    loginUser,
  };
}
