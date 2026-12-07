export type RoutePath =
  | '/'
  | '/academics'
  | '/departments'
  | '/faculty'
  | '/research'
  | '/library'
  | '/campus-life'
  | '/smart-campus'
  | '/events'
  | '/admissions'
  | '/placements'
  | '/alumni'
  | '/portal'
  | '/about';

export interface RouteMatch {
  path: RoutePath;
  subId?: string;
  query: Record<string, string>;
}

export type DegreeLevel = 'Undergraduate' | 'Postgraduate' | 'Doctoral' | 'Certificate';
export type CourseModality = 'In-Person Lab' | 'Hybrid Studio' | 'Interactive Seminar' | 'Research Practicum';

export interface CourseSyllabusUnit {
  readonly week: number;
  readonly topic: string;
  readonly hours: number;
}

export interface CourseRecord {
  readonly id: string;
  readonly code: string;
  readonly title: string;
  readonly departmentId: string;
  readonly departmentName: string;
  readonly level: DegreeLevel;
  readonly credits: number;
  readonly semester: 'Fall' | 'Spring' | 'Summer';
  readonly modality: CourseModality;
  readonly instructor: string;
  readonly scheduleSlot: string;
  readonly roomCode: string;
  readonly seatsAvailable: number;
  readonly maxSeats: number;
  readonly prerequisites: readonly string[];
  readonly summary: string;
  readonly syllabus: readonly CourseSyllabusUnit[];
}

export interface DepartmentRecord {
  readonly id: string;
  readonly code: string;
  readonly name: string;
  readonly school: string;
  readonly dean: string;
  readonly building: string;
  readonly establishedYear: number;
  readonly facultyCount: number;
  readonly studentCount: number;
  readonly researchLabsCount: number;
  readonly accreditation: string;
  readonly tagline: string;
  readonly description: string;
  readonly flagshipPrograms: readonly string[];
  readonly keyResearchAreas: readonly string[];
}

export interface FacultyRecord {
  readonly id: string;
  readonly name: string;
  readonly rank: 'Distinguished Professor' | 'Professor' | 'Associate Professor' | 'Assistant Professor' | 'Research Fellow';
  readonly departmentId: string;
  readonly departmentName: string;
  readonly labName: string;
  readonly email: string;
  readonly officeRoom: string;
  readonly officeHours: string;
  readonly hIndex: number;
  readonly publicationsCount: number;
  readonly grantsActiveUsd: number;
  readonly specializations: readonly string[];
  readonly bio: string;
  readonly acceptingAdvisees: boolean;
}

export interface ResearchProjectRecord {
  readonly id: string;
  readonly grantCode: string;
  readonly title: string;
  readonly departmentId: string;
  readonly labName: string;
  readonly principalInvestigator: string;
  readonly fundingAgency: string;
  readonly grantAmountUsd: number;
  readonly trlLevel: number;
  readonly year: number;
  readonly status: 'Active' | 'Patent Filed' | 'Published' | 'Industry Trial';
  readonly domainTag: string;
  readonly datasetAvailable: boolean;
  readonly abstract: string;
}

export interface LibraryResourceRecord {
  readonly id: string;
  readonly isbnOrDoi: string;
  readonly title: string;
  readonly authors: string;
  readonly category: string;
  readonly format: 'E-Book' | 'Print Volume' | 'IEEE/ACM Paper' | 'Open Dataset' | 'Thesis';
  readonly year: number;
  readonly shelfLocation: string;
  readonly copiesAvailable: number;
  readonly totalCopies: number;
  readonly citableBibtexKey: string;
  readonly summary: string;
}

export interface SmartRoomRecord {
  readonly id: string;
  readonly roomCode: string;
  readonly buildingName: string;
  readonly floor: number;
  readonly roomType: 'Smart Lecture Hall' | 'Robotics & IoT Lab' | 'Quantum Cleanroom' | 'Design Studio' | 'Seminar Pod' | 'Auditorium';
  readonly capacity: number;
  readonly currentOccupancy: number;
  readonly temperatureC: number;
  readonly co2Ppm: number;
  readonly solarSharePct: number;
  readonly avEquipment: readonly string[];
  readonly availableForBooking: boolean;
}

export interface HostelDiningRecord {
  readonly id: string;
  readonly kind: 'Hostel Suite' | 'Dining Menu' | 'Shuttle Route' | 'Wellness Facility';
  readonly name: string;
  readonly zone: string;
  readonly capacityOrCalories: number;
  readonly metricLabel: string;
  readonly pricePerTermOrPrep: string;
  readonly tags: readonly string[];
  readonly status: 'Available' | 'Peak Hours' | 'Express Active' | 'Open';
  readonly details: string;
}

export interface CampusEventRecord {
  readonly id: string;
  readonly title: string;
  readonly category: 'AI Hackathon' | 'Technical Symposium' | 'Cultural Fest' | 'Startup Pitch' | 'Sports Championship' | 'Workshop';
  readonly organizer: string;
  readonly dateLabel: string;
  readonly timeSlot: string;
  readonly venue: string;
  readonly seatsRemaining: number;
  readonly totalSeats: number;
  readonly registrationFee: string;
  readonly description: string;
}

export interface PlacementOpportunityRecord {
  readonly id: string;
  readonly company: string;
  readonly roleTitle: string;
  readonly opportunityType: 'Summer Internship' | 'Full-Time Role' | 'Research Fellowship' | 'Merit Scholarship';
  readonly departmentFocus: string;
  readonly location: string;
  readonly compensation: string;
  readonly deadline: string;
  readonly minCgpa: number;
  readonly skills: readonly string[];
  readonly summary: string;
}

export interface AlumniStartupRecord {
  readonly id: string;
  readonly name: string;
  readonly cohortYear: number;
  readonly departmentName: string;
  readonly recordType: 'Alumni Mentor' | 'Campus Startup';
  readonly organizationOrSector: string;
  readonly roleOrStage: string;
  readonly city: string;
  readonly mentorshipTopics: readonly string[];
  readonly bio: string;
}

export interface TimetableSlotRecord {
  readonly id: string;
  readonly courseCode: string;
  readonly courseTitle: string;
  readonly day: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday';
  readonly timeRange: string;
  readonly buildingRoom: string;
  readonly examHall: string;
  readonly examSeatPrefix: string;
  readonly examDate: string;
  readonly moduleSummary: string;
}

export interface BookingEntry {
  readonly id: string;
  readonly category: 'Office Hours' | 'Library Seat' | 'Smart Room' | 'Event RSVP' | 'Lab Access' | 'Mentor Session' | 'Placement Application' | 'Hostel Room';
  readonly title: string;
  readonly detail: string;
  readonly slot: string;
  readonly createdAt: string;
  readonly confirmationCode: string;
}

export interface HelpdeskTicket {
  readonly id: string;
  readonly category: 'Smart Classroom AV' | 'Campus Wi-Fi 7' | 'Hostel Maintenance' | 'Academic Portal' | 'Lab Safety';
  readonly subject: string;
  readonly location: string;
  readonly priority: 'Standard' | 'Urgent';
  readonly status: 'Queued' | 'Dispatched' | 'Resolved';
  readonly createdAt: string;
}

export interface AdmissionApplication {
  readonly id: string;
  readonly applicantName: string;
  readonly email: string;
  readonly program: string;
  readonly level: DegreeLevel;
  readonly gpa: string;
  readonly submittedAt: string;
}
