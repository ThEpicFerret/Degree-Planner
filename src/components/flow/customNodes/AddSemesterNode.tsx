import { NodeProps } from '@xyflow/react';
import { AddSemesterDisplayNode } from '../../../types/flow'; // Adjusted import path

const AddSemesterNode = ({ data, selected }: NodeProps<AddSemesterDisplayNode>) => {
  const handleAddClick = () => {
    data.onAddSemester();
  };

  const handleAddSummerClick = () => {
    if (data.onAddSummerSemester) {
      data.onAddSummerSemester();
    } else {
      data.onAddSemester();
    }
  };

  return (
    <div className="flex flex-col gap-2.5 w-[240px]" dir="rtl">
      <button
        type="button"
        onClick={handleAddClick}
        className={`add-semester-node p-4 w-full h-[84px] flex items-center justify-center 
                    border-2 border-dashed !border-green-500 dark:!border-green-700 
                    !text-green-600 dark:!text-green-400 font-semibold
                    hover:!border-green-600 hover:!text-green-700 dark:hover:!border-green-500 dark:hover:!text-green-300
                    rounded-lg transition-colors !bg-green-50 dark:!bg-green-900 dark:!bg-opacity-30
                    ${selected ? 'ring-2 ring-green-500' : ''}`}
        title="הוסף סמסטר רגיל חדש לתוכנית שלך"
      >
        + הוסף סמסטר
      </button>

      {data.onAddSummerSemester && (
        <button
          type="button"
          onClick={handleAddSummerClick}
          className="add-semester-node p-3 w-full h-[54px] flex items-center justify-center gap-1.5
                     border-2 border-dashed !border-amber-500 dark:!border-amber-600
                     !text-amber-700 dark:!text-amber-300 font-semibold text-sm
                     hover:!border-amber-600 hover:!text-amber-800 dark:hover:!border-amber-400 dark:hover:!text-amber-200
                     rounded-lg transition-colors !bg-amber-50 dark:!bg-amber-950/40"
          title="הוסף סמסטר קיץ אופציונלי לתוכנית שלך"
        >
          <span>☀️</span>
          <span>+ הוסף סמסטר קיץ</span>
        </button>
      )}
    </div>
  );
};

export default AddSemesterNode;