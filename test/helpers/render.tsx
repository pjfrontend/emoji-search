import React from 'react';
import {render} from '@testing-library/react';
import {MemoryRouter, Route, Routes, useLocation} from 'react-router-dom';

/** Shows the current URL so tests can assert on navigation. */
export function LocationDisplay() {
  const {pathname, search} = useLocation();
  return <div data-testid="location">{decodeURIComponent(pathname + search)}</div>;
}

export function renderAt(ui: React.ReactElement, route = '/') {
  return render(
    <MemoryRouter initialEntries={[route]}>
      {ui}
      <LocationDisplay />
    </MemoryRouter>
  );
}

/** Renders `element` at `pattern` (e.g. "/group/:subgroup") with the browser at `url`. */
export function renderRoute(pattern: string, element: React.ReactElement, url: string) {
  return render(
    <MemoryRouter initialEntries={[url]}>
      <Routes>
        <Route path={pattern} element={element} />
      </Routes>
      <LocationDisplay />
    </MemoryRouter>
  );
}
