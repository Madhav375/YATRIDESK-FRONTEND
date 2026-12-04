export default function Field({ label, as = 'input', options, className = '', ...props }) {
  const Control = as;
  return (
    <label className={`block font-semibold ${className}`}>
      {label}
      {as === 'select' ? (
        <select className="input" {...props}>
          {options.map((option) => {
            const [value, text] = Array.isArray(option) ? option : [option, option];
            return (
              <option key={value} value={value}>
                {text}
              </option>
            );
          })}
        </select>
      ) : (
        <Control className="input" {...(as === 'textarea' ? { rows: 4 } : {})} {...props} />
      )}
    </label>
  );
}
