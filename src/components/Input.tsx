type InputVariant = 'primary' | 'secondary';

type InputProps = {
  name: string;
  type: string;
  label?: string;
  placeholder?: string;
  className?: string;
  variant?: InputVariant;
  required?: boolean;
  min?: number | string;
  step?: number | string;
  maxLength?: number;
  defaultValue?: string;
  options?: readonly string[];
};

const variants: Record<
  InputVariant,
  {
    border: string;
    legend: string;
  }
> = {
  primary: {
    border: 'border-border focus-within:border-lime',
    legend: 'text-white group-focus-within:bg-lime group-focus-within:text-black',
  },
  secondary: {
    border: 'border-border focus-within:border-slight-lime',
    legend:
      'text-muted group-focus-within:bg-slight-lime group-focus-within:text-black',
  },
};

export const Input = ({
  name,
  type,
  className = '',
  placeholder,
  label,
  variant = 'primary',
  required,
  min,
  step,
  maxLength,
  defaultValue,
  options = [],
}: InputProps) => {
  const displayLabel = label ?? name.replace(/_/g, ' '); // ex: full_name -> full name
  const controlClass = 'w-full min-w-0 bg-transparent px-1 focus:outline-none';

  return (
    <fieldset
      className={`group min-w-0 p-2 border rounded-xl text-white ${variants[variant].border} ${className}`}
    >
      <legend
        className={`px-1 capitalize rounded ${variants[variant].legend}`}
      >
        {displayLabel}
      </legend>
      {type === 'select' ? (
        <select
          className={controlClass}
          name={name}
          id={name}
          required={required}
          defaultValue={defaultValue ?? options[0]}
        >
          {options.map((option) => (
            <option key={option} value={option} className='bg-panel text-white'>
              {option}
            </option>
          ))}
        </select>
      ) : type === 'textarea' ? (
        <textarea
          className={`${controlClass} resize-y`}
          name={name}
          id={name}
          rows={3}
          maxLength={maxLength ?? 500}
          required={required}
          placeholder={placeholder}
          defaultValue={defaultValue}
        />
      ) : (
        <input
          className={controlClass}
          name={name}
          id={name}
          type={type}
          required={required}
          placeholder={placeholder}
          min={min}
          step={step}
          maxLength={maxLength}
          defaultValue={defaultValue}
        />
      )}
    </fieldset>
  );
};
