import type {
  AlumniStartupRecord,
  CampusEventRecord,
  CourseRecord,
  FacultyRecord,
  HostelDiningRecord,
  LibraryResourceRecord,
  PlacementOpportunityRecord,
  ResearchProjectRecord,
  SmartRoomRecord,
  TimetableSlotRecord,
} from '../types/campus';

const cache: {
  courses?: readonly CourseRecord[];
  faculty?: readonly FacultyRecord[];
  research?: readonly ResearchProjectRecord[];
  library?: readonly LibraryResourceRecord[];
  rooms?: readonly SmartRoomRecord[];
  campusLife?: readonly HostelDiningRecord[];
  events?: readonly CampusEventRecord[];
  placements?: readonly PlacementOpportunityRecord[];
  alumni?: readonly AlumniStartupRecord[];
  timetables?: readonly TimetableSlotRecord[];
} = {};

export async function loadCourses(): Promise<readonly CourseRecord[]> {
  if (cache.courses) return cache.courses;
  const mod = await import('./courses/index');
  cache.courses = await mod.loadAllCourses();
  return cache.courses;
}

export async function loadFaculty(): Promise<readonly FacultyRecord[]> {
  if (cache.faculty) return cache.faculty;
  const mod = await import('./faculty/index');
  cache.faculty = await mod.loadAllFaculty();
  return cache.faculty;
}

export async function loadResearch(): Promise<readonly ResearchProjectRecord[]> {
  if (cache.research) return cache.research;
  const mod = await import('./research/index');
  cache.research = await mod.loadAllResearch();
  return cache.research;
}

export async function loadLibrary(): Promise<readonly LibraryResourceRecord[]> {
  if (cache.library) return cache.library;
  const mod = await import('./library/index');
  cache.library = await mod.loadAllLibrary();
  return cache.library;
}

export async function loadSmartRooms(): Promise<readonly SmartRoomRecord[]> {
  if (cache.rooms) return cache.rooms;
  const mod = await import('./rooms/index');
  cache.rooms = await mod.loadAllRooms();
  return cache.rooms;
}

export async function loadCampusLife(): Promise<readonly HostelDiningRecord[]> {
  if (cache.campusLife) return cache.campusLife;
  const mod = await import('./campusLife/index');
  cache.campusLife = await mod.loadAllCampusLife();
  return cache.campusLife;
}

export async function loadEvents(): Promise<readonly CampusEventRecord[]> {
  if (cache.events) return cache.events;
  const mod = await import('./events/index');
  cache.events = await mod.loadAllEvents();
  return cache.events;
}

export async function loadPlacements(): Promise<readonly PlacementOpportunityRecord[]> {
  if (cache.placements) return cache.placements;
  const mod = await import('./placements/index');
  cache.placements = await mod.loadAllPlacements();
  return cache.placements;
}

export async function loadAlumni(): Promise<readonly AlumniStartupRecord[]> {
  if (cache.alumni) return cache.alumni;
  const mod = await import('./alumni/index');
  cache.alumni = await mod.loadAllAlumni();
  return cache.alumni;
}

export async function loadTimetables(): Promise<readonly TimetableSlotRecord[]> {
  if (cache.timetables) return cache.timetables;
  const mod = await import('./timetables/index');
  cache.timetables = await mod.loadAllTimetables();
  return cache.timetables;
}
