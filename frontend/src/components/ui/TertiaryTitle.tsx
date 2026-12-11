interface TertiaryTitleProps {
  title: string;
  id?: string;
  className?: string;
}

const TertiaryTitle = ({ title, id, className = "" }: TertiaryTitleProps) => {
  return (
    <h3 id={id} className={`text-content-secondary mb-3 ${className}`}>
      {title}
    </h3>
  );
};

export default TertiaryTitle;
