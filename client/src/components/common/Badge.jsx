const Badge = ({ className, variant = 'default', children }) => {
  const variants = {
    default: 'bg-gray-100 text-gray-700 border border-gray-200',
    simulated: 'bg-amber-100 text-amber-700 border border-amber-200',
    live: 'bg-green-100 text-green-700 border border-green-200',
    cheapest: 'bg-success-500 text-white',
    brand: 'bg-brand-100 text-brand-700 border border-brand-200',
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${variants[variant]} ${className || ''}`}
    >
      {children}
    </span>
  );
};

export default Badge;