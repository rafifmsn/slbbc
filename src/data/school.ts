import schoolData from './school.json';

export type BrandAccentColor = 'purple' | 'blue' | 'green' | 'orange';

export interface StatCardItem {
  value: string;
  title: string;
  description: string;
  color: BrandAccentColor;
}

export interface GradeItem {
  level: string;
  label: string;
  detail: string;
}

export interface ServiceItem {
  code: string;
  title: string;
  color: BrandAccentColor;
  summary: string;
  highlights: string[];
}

export interface SpmbStepItem {
  step: string;
  title: string;
  color: BrandAccentColor;
  desc: string;
}

export interface SchoolProfile {
  name: string;
  officialName: string;
  npsn: string;
  accreditation: string;
  accreditationGrade: string;
  accreditationIssuer: string;
  accreditationYearRange: string;
  accreditationSk: string;
  accreditationPeriod: string;
  showAccreditationBadge: boolean;
  foundation: string;
  status: string;
  academicYear: string;
  freeSchoolProgram: string;
  freeSchoolBadgeTop: string;
  freeSchoolBadgeBottom: string;
  freeSchoolPill: string;
  freeSchoolDecree: string;
  freeSchoolQuota: number;
  freeSchoolPortalUrl: string;
  showFreeSchoolBadge: boolean;
  address: string;
  shortAddress: string;
  locationHint: string;
  coordinates: { lat: number; lng: number };
  mapsUrl: string;
  phoneOffice: string;
  whatsappDisplay: string;
  whatsappHref: string;
  email: string;
  curriculum: string;
  schedule: string;
  facilitiesSummary: string[];
  copyrightYear: string;
  hero: {
    description: string;
    primaryCta: string;
    secondaryCta: string;
  };
  learningHubHighlight: {
    badge: string;
    title: string;
    description: string;
  };
  stats: {
    studentsTotal: number;
    studentsMale: number;
    studentsFemale: number;
    classesTotal: number;
    avgStudentsPerClass: number;
    teachersTotal: number;
    teachersS1Percent: string;
    teachersCertifiedPercent: string;
    classroomTvs: number;
    classrooms: number;
    libraries: number;
  };
  statCards: StatCardItem[];
  grades: GradeItem[];
  services: ServiceItem[];
  spmb: {
    steps: SpmbStepItem[];
    documents: string[];
  };
}

export const SCHOOL: SchoolProfile = schoolData as SchoolProfile;
