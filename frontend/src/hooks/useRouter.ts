import { useCallback, useEffect, useState } from 'react';

export interface RouteState {
  pathname: string;
  search: string;
}

function readRoute(): RouteState {
  return {
    pathname: window.location.pathname || '/',
    search: window.location.search || '',
  };
}

export function useRouter() {
  const [route, setRoute] = useState<RouteState>(readRoute);

  useEffect(() => {
    const onPopState = () => {
      setRoute(readRoute());
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((to: string) => {
    const url = new URL(to, window.location.origin);
    const nextPath = url.pathname;
    const nextSearch = url.search;
    if (nextPath !== window.location.pathname || nextSearch !== window.location.search) {
      window.history.pushState(null, '', `${nextPath}${nextSearch}`);
      setRoute({ pathname: nextPath, search: nextSearch });
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const params = new URLSearchParams(route.search);

  return {
    pathname: route.pathname,
    search: route.search,
    params,
    navigate,
  };
}
