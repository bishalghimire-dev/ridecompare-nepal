import { Bike, Car } from 'lucide-react';
import { RIDE_TYPES, RIDE_TYPE_LABELS, RIDE_TYPE_ICONS } from '../../utils/constants';

const RideTypeSelector = ({ value, onChange }) => {
  const types = [
    { id: RIDE_TYPES.BIKE, label: RIDE_TYPE_LABELS[RIDE_TYPES.BIKE], icon: Bike },
    { id: RIDE_TYPES.CAR, label: RIDE_TYPE_LABELS[RIDE_TYPES.CAR], icon: Car },
  ];

  return (
    <div className="grid grid-cols-2 gap-2">
      {types.map((type) => {
        const Icon = type.icon;
        const isSelected = value === type.id;
        return (
          <button
            key={type.id}
            onClick={() => onChange(type.id)}
            className={`flex flex-col items-center justify-center gap-2 p-4 rounded-xl border transition-all duration-200 ${
              isSelected
                ? 'bg-brand-50 border-brand-600 text-brand-700 shadow-sm shadow-brand-100'
                : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300 hover:text-gray-900'
            }`}
            aria-pressed={isSelected}
            role="radio"
            aria-checked={isSelected}
          >
            <Icon className={`w-6 h-6 ${isSelected ? 'fill-current' : ''}`} />
            <span className="text-xs font-medium">{type.label}</span>
          </button>
        );
      })}
    </div>
  );
};

export default RideTypeSelector;