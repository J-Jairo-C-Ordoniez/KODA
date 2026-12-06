"use client";

import { useCallback, useReducer } from "react";
import { useRouter } from "next/navigation";
import type { z } from "zod";

import registerBusinessApi, {
  type RegisterFormData,
} from "@/features/auth/api/auth.api";
import { setPendingAuthCredentials } from "@/features/auth/hooks/pendingAuthCredentials";
import {
  normalizeColombianWhatsApp,
  registerSchema,
  registerStepOneSchema,
  registerStepTwoSchema,
} from "@/features/auth/schemas/auth.schemas";

export type RegisterField = keyof RegisterFormData;

export type RegisterFieldErrors = Partial<Record<RegisterField, string>>;

type State = {
  formData: RegisterFormData;
  fieldErrors: RegisterFieldErrors;
  isLoading: boolean;
  error: string | null;
};

type Action =
  | { type: "UPDATE_FIELD"; field: RegisterField; value: string }
  | { type: "SET_FIELD_ERROR"; field: RegisterField; message?: string }
  | { type: "SET_FIELD_ERRORS"; errors: RegisterFieldErrors }
  | { type: "REGISTER_START" }
  | { type: "REGISTER_SUCCESS" }
  | { type: "REGISTER_ERROR"; payload: string };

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
      };
    case "REGISTER_START":
      return { ...state, isLoading: true, error: null };
    case "REGISTER_SUCCESS":
      return { ...state, isLoading: false, error: null };
    case "REGISTER_ERROR":
      return { ...state, isLoading: false, error: action.payload };
    default:
      return state;
  }
}

function mapIssuesToFieldErrors(
  issues: { path: PropertyKey[]; message: string }[]
): RegisterFieldErrors {
  const errors: RegisterFieldErrors = {};
  for (const issue of issues) {
    const field = issue.path[0] as RegisterField | undefined;
    if (field && !errors[field]) {
      errors[field] = issue.message;
    }
  }
  return errors;
}

export default function useRegister() {
  const router = useRouter();

  const [state, dispatch] = useReducer(reducer, {
    formData: {
      name: "",
      email: "",
      password: "",
      businessName: "",
      whatsApp: "",
      type: "ropa",
    },
    fieldErrors: {},
    isLoading: false,
    error: null,
  });

  const validateWithSchema = useCallback(
    <T>(schema: z.ZodType<T>, input: unknown): T | null => {
      const parsed = schema.safeParse(input);
      if (!parsed.success) {
        dispatch({
          type: "SET_FIELD_ERRORS",
          errors: mapIssuesToFieldErrors(parsed.error.issues),
        });
        return null;
      }
      return parsed.data;
    },
    []
  );

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      const field = e.target.name as RegisterField;
      if (!(field in registerSchema.shape)) return;

      dispatch({
        type: "UPDATE_FIELD",
        field,
        value: e.target.value,
      });
    },
    []
  );

  const handleBlur = useCallback(
    (e: React.FocusEvent<HTMLInputElement | HTMLSelectElement>) => {
      const field = e.target.name as RegisterField;
      if (!(field in registerSchema.shape)) return;
      if (!e.target.value) return;

      const parsed = registerSchema.shape[field].safeParse(e.target.value);
      dispatch({
        type: "SET_FIELD_ERROR",
        field,
        message: parsed.success ? undefined : parsed.error.issues[0]?.message,
      });
    },
    []
  );

  const validateStepOne = useCallback(() => {
    return (
      validateWithSchema(registerStepOneSchema, {
        businessName: state.formData.businessName,
        type: state.formData.type,
        whatsApp: state.formData.whatsApp,
      }) !== null
    );
  }, [
    state.formData.businessName,
    state.formData.type,
    state.formData.whatsApp,
    validateWithSchema,
  ]);

  const registerUser = useCallback(
    async (e: React.SyntheticEvent<HTMLFormElement>) => {
      e.preventDefault();
      if (state.isLoading) return;

      const stepTwoData = validateWithSchema(registerStepTwoSchema, {
        name: state.formData.name,
        email: state.formData.email,
        password: state.formData.password,
      });
      if (!stepTwoData) return;

      const payload: RegisterFormData = {
        businessName: state.formData.businessName.trim(),
        type: state.formData.type,
        whatsApp: normalizeColombianWhatsApp(state.formData.whatsApp),
        ...stepTwoData,
      };

      dispatch({ type: "REGISTER_START" });

      try {
        await registerBusinessApi(payload);
        setPendingAuthCredentials(payload.email, payload.password);
        dispatch({ type: "REGISTER_SUCCESS" });
        router.push(
          `/auth/verify-email?email=${encodeURIComponent(payload.email)}`
        );
      } catch (err: unknown) {
        const message =
          err instanceof Error
            ? err.message
            : "Ocurrió un error inesperado al registrar.";
        dispatch({ type: "REGISTER_ERROR", payload: message });
      }
    },
    [state.formData, state.isLoading, router, validateWithSchema]
  );

  return {
    formData: state.formData,
    fieldErrors: state.fieldErrors,
    loading: state.isLoading,
    error: state.error,
    handleChange,
    handleBlur,
    validateStepOne,
    registerUser,
  };
}
