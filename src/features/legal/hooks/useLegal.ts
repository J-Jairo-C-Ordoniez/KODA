import { useEffect, useReducer } from "react";
import fetchPolicyApi, { LegalDocumentKey, Policy } from "@/features/legal/api/legal.api";

type State = {
  policy: Policy | null;
  isLoading: boolean;
  error: string | null;
};

type Action =
  | { type: "FETCH_START" }
  | { type: "FETCH_SUCCESS"; payload: Policy }
  | { type: "FETCH_ERROR"; payload: string };

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "FETCH_START":
      return { ...state, isLoading: true, error: null };
    case "FETCH_SUCCESS":
      return { ...state, policy: action.payload, isLoading: false, error: null };
    case "FETCH_ERROR":
      return { ...state, isLoading: false, error: action.payload };
    default:
      return state;
  }
}

export default function useLegal(documentKey: LegalDocumentKey) {
  const [state, dispatch] = useReducer(reducer, {
    policy: null,
    isLoading: true,
    error: null,
  });

  useEffect(() => {
    let isCancelled = false;

    const loadPolicy = async () => {
      if (!documentKey) return;

      dispatch({ type: "FETCH_START" });
      try {
        const data = await fetchPolicyApi(documentKey);
        if (!isCancelled) {
          dispatch({ type: "FETCH_SUCCESS", payload: data });
        }
      } catch (err: unknown) {
        if (!isCancelled) {
          const message =
            err instanceof Error
              ? err.message
              : "No pudimos cargar este documento legal en este momento.";
          dispatch({ type: "FETCH_ERROR", payload: message });
        }
      }
    };

    loadPolicy();

    return () => {
      isCancelled = true;
    };
  }, [documentKey]);

  return state;
}