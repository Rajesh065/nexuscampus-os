import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { AdmissionApplication, BookingEntry, CourseRecord, HelpdeskTicket } from '../types/campus';

type ThemeMode = 'light' | 'dark';

interface CampusState {
  theme: ThemeMode;
  studyPlan: CourseRecord[];
  bookings: BookingEntry[];
  tickets: HelpdeskTicket[];
  applications: AdmissionApplication[];
  mealPlanIds: string[];
  toastMessage: string | null;
}

interface CampusContextValue extends CampusState {
  toggleTheme: () => void;
  addToStudyPlan: (course: CourseRecord) => void;
  removeFromStudyPlan: (courseId: string) => void;
  addBooking: (entry: Omit<BookingEntry, 'id' | 'createdAt' | 'confirmationCode'>) => BookingEntry;
  removeBooking: (bookingId: string) => void;
  addTicket: (ticket: Omit<HelpdeskTicket, 'id' | 'createdAt' | 'status'>) => HelpdeskTicket;
  advanceTicketStatus: (ticketId: string) => void;
  submitApplication: (app: Omit<AdmissionApplication, 'id' | 'submittedAt'>) => AdmissionApplication;
  toggleMealPlanItem: (itemId: string, label: string) => void;
  notify: (message: string) => void;
  dismissToast: () => void;
}

const STORAGE_KEY = 'nexuscampus_os_state_v26';

const DEFAULT_TICKETS: HelpdeskTicket[] = [
  {
    id: 'TKT-9041',
    category: 'Smart Classroom AV',
    subject: '4K Laser Array Calibration in Turing Hall 204',
    location: 'Turing Computing Center - Room 204',
    priority: 'Standard',
    status: 'Dispatched',
    createdAt: '2026-12-06 09:15',
  },
  {
    id: 'TKT-9042',
    category: 'Campus Wi-Fi 7',
    subject: '6 GHz AP roaming handoff check at Quantum Wing',
    location: 'Dirac Quantum Lab - Level 3',
    priority: 'Urgent',
    status: 'Queued',
    createdAt: '2026-12-07 11:40',
  },
];

const DEFAULT_BOOKINGS: BookingEntry[] = [
  {
    id: 'BK-4101',
    category: 'Library Seat',
    title: 'Silent Research Pod B-14',
    detail: 'Central Digital Commons — Acoustic Focus Zone',
    slot: 'Today, 16:00 - 18:00',
    createdAt: '2026-12-07 08:30',
    confirmationCode: 'NX-LIB-8841',
  },
];

const CampusContext = createContext<CampusContextValue | null>(null);

function loadPersistedState(): Partial<CampusState> {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Partial<CampusState>;
  } catch {
    return {};
  }
}

export function CampusProvider({ children }: { children: ReactNode }) {
  const initial = useMemo(() => loadPersistedState(), []);
  const [theme, setTheme] = useState<ThemeMode>(initial.theme ?? 'light');
  const [studyPlan, setStudyPlan] = useState<CourseRecord[]>(initial.studyPlan ?? []);
  const [bookings, setBookings] = useState<BookingEntry[]>(initial.bookings ?? DEFAULT_BOOKINGS);
  const [tickets, setTickets] = useState<HelpdeskTicket[]>(initial.tickets ?? DEFAULT_TICKETS);
  const [applications, setApplications] = useState<AdmissionApplication[]>(initial.applications ?? []);
  const [mealPlanIds, setMealPlanIds] = useState<string[]>(initial.mealPlanIds ?? []);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ theme, studyPlan, bookings, tickets, applications, mealPlanIds })
      );
    } catch {
      // Ignore quota errors in restricted browsing contexts
    }
  }, [theme, studyPlan, bookings, tickets, applications, mealPlanIds]);

  const notify = useCallback((message: string) => {
    setToastMessage(message);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 4500);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const dismissToast = useCallback(() => setToastMessage(null), []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === 'light' ? 'dark' : 'light';
      setToastMessage(`Switched interface theme to ${next} mode.`);
      return next;
    });
  }, []);

  const addToStudyPlan = useCallback((course: CourseRecord) => {
    setStudyPlan((prev) => {
      if (prev.some((c) => c.id === course.id)) {
        setToastMessage(`${course.code} is already in your Study Plan.`);
        return prev;
      }
      setToastMessage(`Added ${course.code}: ${course.title} to your Study Plan.`);
      return [...prev, course];
    });
  }, []);

  const removeFromStudyPlan = useCallback((courseId: string) => {
    setStudyPlan((prev) => {
      const target = prev.find((c) => c.id === courseId);
      if (target) {
        setToastMessage(`Removed ${target.code} from your Study Plan.`);
      }
      return prev.filter((c) => c.id !== courseId);
    });
  }, []);

  const addBooking = useCallback(
    (entry: Omit<BookingEntry, 'id' | 'createdAt' | 'confirmationCode'>): BookingEntry => {
      const created: BookingEntry = {
        ...entry,
        id: `BK-${Math.floor(1000 + Math.random() * 9000)}`,
        createdAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
        confirmationCode: `NX-${Math.random().toString(36).slice(2, 6).toUpperCase()}-${Math.floor(100 + Math.random() * 899)}`,
      };
      setBookings((prev) => [created, ...prev]);
      setToastMessage(`Confirmed ${created.category}: ${created.title} (${created.confirmationCode}).`);
      return created;
    },
    []
  );

  const removeBooking = useCallback((bookingId: string) => {
    setBookings((prev) => {
      const found = prev.find((b) => b.id === bookingId);
      if (found) {
        setToastMessage(`Cancelled reservation ${found.confirmationCode}.`);
      }
      return prev.filter((b) => b.id !== bookingId);
    });
  }, []);

  const addTicket = useCallback(
    (ticket: Omit<HelpdeskTicket, 'id' | 'createdAt' | 'status'>): HelpdeskTicket => {
      const created: HelpdeskTicket = {
        ...ticket,
        id: `TKT-${Math.floor(1000 + Math.random() * 9000)}`,
        status: 'Queued',
        createdAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
      };
      setTickets((prev) => [created, ...prev]);
      setToastMessage(`Helpdesk ticket ${created.id} submitted to Campus Operations.`);
      return created;
    },
    []
  );

  const advanceTicketStatus = useCallback((ticketId: string) => {
    setTickets((prev) =>
      prev.map((t) => {
        if (t.id !== ticketId) return t;
        const nextStatus: HelpdeskTicket['status'] =
          t.status === 'Queued' ? 'Dispatched' : t.status === 'Dispatched' ? 'Resolved' : 'Resolved';
        setToastMessage(`Ticket ${t.id} updated to ${nextStatus}.`);
        return { ...t, status: nextStatus };
      })
    );
  }, []);

  const submitApplication = useCallback(
    (app: Omit<AdmissionApplication, 'id' | 'submittedAt'>): AdmissionApplication => {
      const created: AdmissionApplication = {
        ...app,
        id: `ADM-2027-${Math.floor(10000 + Math.random() * 89999)}`,
        submittedAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
      };
      setApplications((prev) => [created, ...prev]);
      setToastMessage(`Application ${created.id} received for ${created.program}.`);
      return created;
    },
    []
  );

  const toggleMealPlanItem = useCallback((itemId: string, label: string) => {
    setMealPlanIds((prev) => {
      const exists = prev.includes(itemId);
      setToastMessage(exists ? `Removed ${label} from daily meal plan.` : `Added ${label} to daily meal plan.`);
      return exists ? prev.filter((id) => id !== itemId) : [...prev, itemId];
    });
  }, []);

  const value = useMemo<CampusContextValue>(
    () => ({
      theme,
      studyPlan,
      bookings,
      tickets,
      applications,
      mealPlanIds,
      toastMessage,
      toggleTheme,
      addToStudyPlan,
      removeFromStudyPlan,
      addBooking,
      removeBooking,
      addTicket,
      advanceTicketStatus,
      submitApplication,
      toggleMealPlanItem,
      notify,
      dismissToast,
    }),
    [
      theme,
      studyPlan,
      bookings,
      tickets,
      applications,
      mealPlanIds,
      toastMessage,
      toggleTheme,
      addToStudyPlan,
      removeFromStudyPlan,
      addBooking,
      removeBooking,
      addTicket,
      advanceTicketStatus,
      submitApplication,
      toggleMealPlanItem,
      notify,
      dismissToast,
    ]
  );

  return <CampusContext.Provider value={value}>{children}</CampusContext.Provider>;
}

export function useCampus(): CampusContextValue {
  const ctx = useContext(CampusContext);
  if (!ctx) {
    throw new Error('useCampus must be used inside CampusProvider');
  }
  return ctx;
}
