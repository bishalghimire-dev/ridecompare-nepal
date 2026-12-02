const Card = ({ className, children, ...props }) => {
  return (
    <div
      className={`bg-white rounded-premium border border-gray-100 shadow-sm ${className || ''}`}
      {...props}
    >
      {children}
    </div>
  );
};

export default Card;