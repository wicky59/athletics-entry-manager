type EducationLevel =  | 'Undergraduate' | 'Master' | 'Doctoral';

interface Athlete{
    id: string;
    name: string;
    educationLevel : EducationLevel;
    grade: number;
    yearsEnrolled: number;

}

const athlete1: Athlete = {
    id: 'A001',
    name: 'Tanaka',
    educationLevel : 'Undergraduate',
    grade: 4,
    yearsEnrolled: 4
};

console.log(`${athlete1.name}の学年は${athlete1.grade}年です。`);