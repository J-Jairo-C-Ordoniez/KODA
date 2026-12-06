import { useEffect, useReducer } from "react";

import fetchPlansApi, { Plan } from "@/features/landing/api/landing.api";

type State = {
  plans: Plan[];
  isLoading: boolean;
  error: string | null;
};

type Action =
  | { type: "FETCH_START" }
  | { type: "FETCH_SUCCESS"; payload: Plan[] }
  | { type: "FETCH_ERROR"; payload: string };

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "FETCH_START":
      return { ...state, isLoading: true, error: null };
    case "FETCH_SUCCESS":
      return { ...state, plans: action.payload, isLoading: false, error: null };
    case "FETCH_ERROR":
      return { ...state, isLoading: false, error: action.payload };
    default:
      return state;
  }
}

export default function useLandingPlans() {
  const [state, dispatch] = useReducer(reducer, {
    plans: [],
    isLoading: true,
    error: null,
  });

  useEffect(() => {
    let isCancelled = false;

    const fetchPlans = async () => {
      dispatch({ type: "FETCH_START" });
      try {
        const data = await fetchPlansApi();
        if (!isCancelled) {
          dispatch({ type: "FETCH_SUCCESS", payload: data });
        }
      } catch (err) {
        if (!isCancelled) {
          const message =
            err instanceof Error
              ? err.message
              : "No pudimos cargar los planes en este momento.";
          dispatch({ type: "FETCH_ERROR", payload: message });
        }
      }
    };

    fetchPlans();

    return () => {
      isCancelled = true;
    };
  }, []);

  return state;
}
