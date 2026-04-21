import { useState } from 'react';

export type AsyncState = {
  loading: boolean;
  error: string;
};

const initialState: AsyncState = {
  loading: false,
  error: '',
};

export function useAsyncState() {
  const [state, setState] = useState<AsyncState>(initialState);

  const setBusy = (loading: boolean, error = '') => {
    setState({ loading, error });
  };

  const handleError = (error: unknown) => {
    const message = typeof error === 'object' && error !== null && 'response' in error
      ? (error as { response?: { data?: { detail?: string; title?: string } } }).response?.data?.detail
          || (error as { response?: { data?: { detail?: string; title?: string } } }).response?.data?.title
          || 'Yêu cầu thất bại.'
      : 'Yêu cầu thất bại.';

    setBusy(false, message);
  };

  return {
    ...state,
    setBusy,
    handleError,
  };
}
