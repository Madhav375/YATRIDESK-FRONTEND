import { useCallback, useEffect, useState } from 'react';
import { api } from '../services/api.js';

// Loads data for a page and exposes loading and error states.
export default function useFetch(path) {
  const [state, setState] = useState({ data: null, error: '', loading: Boolean(path), path });
  const [version, setVersion] = useState(0);

  useEffect(() => {
    if (!path) return undefined;
    let active = true;
    setState((old) => ({
      data: old.path === path ? old.data : null,
      error: '',
      loading: true,
      path,
    }));
    api
      .get(path)
      .then((data) => active && setState({ data, error: '', loading: false, path }))
      .catch(
        (error) => active && setState({ data: null, error: error.message, loading: false, path })
      );
    return () => {
      active = false;
    };
  }, [path, version]);

  const reload = useCallback(() => setVersion((number) => number + 1), []);
  const setData = useCallback((data) => setState((old) => ({ ...old, data })), []);

  // Data from a previous address is never handed to the new page.
  const fresh = state.path === path;
  return {
    data: fresh ? state.data : null,
    error: fresh ? state.error : '',
    loading: fresh ? state.loading : true,
    reload,
    setData,
  };
}
