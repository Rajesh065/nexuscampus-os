import { useCallback, useEffect, useState } from 'react';
import type { RouteMatch, RoutePath } from '../types/campus';

const VALID_ROUTES: readonly RoutePath[] = [
  '/',
  '/academics',
  '/departments',
  '/faculty',
  '/research',
  '/library',
  '/campus-life',
  '/smart-campus',
  '/events',
  '/admissions',
  '/placements',
  '/alumni',
  '/portal',
  '/about',
];

const ROUTE_TITLES: Record<RoutePath, string> = {
  '/': 'Command Center | NexusCampus OS',
  '/academics': 'Academic Course Catalog | NexusCampus OS',
  '/departments': 'Schools & Departments | NexusCampus OS',
  '/faculty': 'Faculty & Research Fellows | NexusCampus OS',
  '/research': 'Research Labs & Publications | NexusCampus OS',
  '/library': 'Smart Digital Library | NexusCampus OS',
  '/campus-life': 'Hostels, Dining & Wellness | NexusCampus OS',
  '/smart-campus': 'IoT Digital Twin & Facilities | NexusCampus OS',
  '/events': 'Events, Hackathons & Clubs | NexusCampus OS',
  '/admissions': 'Admissions & Aid Estimator | NexusCampus OS',
  '/placements': 'Internships & Career Launchpad | NexusCampus OS',
  '/alumni': 'Alumni Network & Incubator | NexusCampus OS',
  '/portal': 'Student & Faculty Portal | NexusCampus OS',
  '/about': 'Governance & Architecture | NexusCampus OS',
};

export function parseHashRoute(rawHash: string): RouteMatch {
  const cleaned = rawHash.replace(/^#/, '') || '/';
  const [pathPart, queryPart] = cleaned.split('?');
  const segments = pathPart.split('/').filter(Boolean);
  const baseCandidate = (segments.length === 0 ? '/' : `/${segments[0]}`) as RoutePath;
  const path: RoutePath = VALID_ROUTES.includes(baseCandidate) ? baseCandidate : '/';
  const subId = segments.length > 1 ? decodeURIComponent(segments.slice(1).join('/')) : undefined;

  const query: Record<string, string> = {};
  if (queryPart) {
    const params = new URLSearchParams(queryPart);
    params.forEach((value, key) => {
      query[key] = value;
    });
  }

  return { path, subId, query };
}

export function buildHashHref(path: RoutePath, subId?: string, query?: Record<string, string>): string {
  const base = subId ? `#${path}/${encodeURIComponent(subId)}` : `#${path}`;
  if (!query || Object.keys(query).length === 0) {
    return base;
  }
  const params = new URLSearchParams(query);
  return `${base}?${params.toString()}`;
}

export function useHashRouter() {
  const [match, setMatch] = useState<RouteMatch>(() => parseHashRoute(window.location.hash));

  useEffect(() => {
    const onHashChange = () => {
      const parsed = parseHashRoute(window.location.hash);
      setMatch(parsed);
      document.title = ROUTE_TITLES[parsed.path];
      window.scrollTo({ top: 0, behavior: 'auto' });
    };

    document.title = ROUTE_TITLES[match.path];
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [match.path]);

  const navigate = useCallback((path: RoutePath, subId?: string, query?: Record<string, string>) => {
    const target = buildHashHref(path, subId, query);
    if (window.location.hash === target) {
      const parsed = parseHashRoute(target);
      setMatch(parsed);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      window.location.hash = target;
    }
  }, []);

  return { match, navigate };
}
