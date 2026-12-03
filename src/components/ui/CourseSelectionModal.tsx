import React, { useState, useMemo, useEffect } from 'react';
import { RawCourseData } from '../../types/data';
import BaseModal from './BaseModal';
import { SemesterOfferingBadge } from './SemesterOfferingBadge';
import { isOfferedInSummer } from '../../utils/semesterOffering';

interface CourseSelectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  courses: RawCourseData[]; // All available courses to list
  onSelectCourse: (course: RawCourseData) => void;
  semesterNumber?: number | null; // Made optional
  semesterName?: string | null;
  isSummerSemester?: boolean;
  customTitle?: string; // New optional prop for custom title
  alreadyTakenCourses?: RawCourseData[]; // New prop for already taken courses
}

export const CourseSelectionModal: React.FC<CourseSelectionModalProps> = ({
  isOpen,
  onClose,
  courses,
  onSelectCourse,
  semesterNumber,
  semesterName,
  isSummerSemester = false,
  customTitle, // New prop
  alreadyTakenCourses = [], // Default to empty array
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [onlySummerOffered, setOnlySummerOffered] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setOnlySummerOffered(false);
    }
  }, [isOpen]);

  // Combine available and already taken courses for display
  const allCoursesForDisplay = useMemo(() => {
    const availableWithStatus = courses.map(course => ({ ...course, isAlreadyTaken: false }));
    const takenWithStatus = alreadyTakenCourses.map(course => ({ ...course, isAlreadyTaken: true }));
    return [...availableWithStatus, ...takenWithStatus];
  }, [courses, alreadyTakenCourses]);

  const filteredCourses = useMemo(() => {
    let list = allCoursesForDisplay;
    if (isSummerSemester && onlySummerOffered) {
      list = list.filter(course => isOfferedInSummer(course.semesters || course.semester) === true);
    }
    if (!searchTerm) {
      return list;
    }
    const q = searchTerm.toLowerCase();
    return list.filter(course => 
      course.name.toLowerCase().includes(q) ||
      course._id.toLowerCase().includes(q)
    );
  }, [allCoursesForDisplay, searchTerm, isSummerSemester, onlySummerOffered]);

  const modalTitle = customTitle 
    ? customTitle 
    : semesterName
      ? `בחר קורס ל${semesterName}${isSummerSemester ? ' (☀️ קיץ)' : ''}`
      : semesterNumber 
        ? `בחר קורס לסמסטר ${semesterNumber}${isSummerSemester ? ' (☀️ קיץ)' : ''}` 
        : "בחר קורס";

  return (
    <BaseModal 
      isOpen={isOpen} 
      onClose={onClose} 
      title={modalTitle}
      maxWidth='max-w-lg'
    >
      {isSummerSemester && (
        <div dir="rtl" className="mb-3 p-2.5 rounded-lg bg-amber-50 dark:bg-amber-950/50 border border-amber-300 dark:border-amber-700 text-xs flex items-center justify-between gap-2 flex-wrap">
          <span className="font-semibold text-amber-800 dark:text-amber-200">
            ☀️ סמסטר קיץ — קורסים שאינם מוצעים בקיץ יסומנו במסגרת אדומה
          </span>
          <label className="flex items-center gap-1.5 cursor-pointer text-amber-900 dark:text-amber-100 font-medium select-none">
            <input
              type="checkbox"
              checked={onlySummerOffered}
              onChange={e => setOnlySummerOffered(e.target.checked)}
              className="rounded border-amber-400 text-amber-600 focus:ring-amber-500"
            />
            <span>הצג רק מוצעים בקיץ</span>
          </label>
        </div>
      )}
      <div className="mb-4">
        <input 
          type="text"
          placeholder="חפש לפי שם או מספר קורס..."
          className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md dark:bg-gray-700 dark:text-gray-200 focus:ring-1 focus:ring-blue-500 outline-none"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>
      <div className="overflow-y-auto flex-grow pr-2 max-h-[50vh] min-h-[200px]">
        {filteredCourses.length > 0 ? (
          <ul className="space-y-2">
            {filteredCourses.map((course) => {
              const offeredInSummer = isSummerSemester
                ? isOfferedInSummer(course.semesters || course.semester)
                : null;
              const notOfferedInSummer = isSummerSemester && offeredInSummer === false;
              return (
              <li key={course._id}>
                <button
                  onClick={() => course.isAlreadyTaken ? undefined : onSelectCourse(course)}
                  disabled={course.isAlreadyTaken}
                  className={`w-full text-right p-3 rounded-md transition-colors rtl-text-force ${
                    course.isAlreadyTaken 
                      ? 'bg-gray-100 dark:bg-gray-800 cursor-not-allowed opacity-75 border border-gray-300 dark:border-gray-600'
                      : notOfferedInSummer
                      ? 'bg-red-50/70 dark:bg-red-950/30 hover:bg-red-100/80 dark:hover:bg-red-950/50 border border-red-400 dark:border-red-600'
                      : 'bg-gray-50 dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600'
                  }`}
                >
                  <div className={`font-medium flex items-center justify-between gap-2 ${
                    course.isAlreadyTaken 
                      ? 'text-gray-600 dark:text-gray-400' 
                      : 'text-gray-800 dark:text-gray-200'
                  }`}>
                    <span>{course.name} ({course._id})</span>
                    {notOfferedInSummer && !course.isAlreadyTaken && (
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-red-600 text-white shrink-0">
                        ⚠️ לא מוצע בקיץ
                      </span>
                    )}
                  </div>
                  <div className={`text-sm ${
                    course.isAlreadyTaken 
                      ? 'text-gray-500 dark:text-gray-500' 
                      : 'text-gray-600 dark:text-gray-400'
                  }`}>
                    נקודות זכות: {course.credits}
                    <span className="mr-2"><SemesterOfferingBadge semesters={course.semesters || course.semester} /></span>
                  </div>
                  {course.isAlreadyTaken && (
                    <div className="text-xs text-blue-600 dark:text-blue-400 mt-1 font-medium">
                      ✓ הקורס כבר נמצא בתכנית הלימודים
                    </div>
                  )}
                </button>
              </li>
              );
            })}
          </ul>
        ) : (
          <p className="text-gray-600 dark:text-gray-400 text-center">לא נמצאו קורסים התואמים את החיפוש.</p>
        )}
      </div>
      <div className="mt-6 flex justify-end">
        <button
          onClick={onClose}
          className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600 transition-colors"
        >
          ביטול
        </button>
      </div>
    </BaseModal>
  );
}; 