import "../../styles/global.css";

const Select = ({
  label,
  name,
  value,
  onChange,
  options = [], // массив опций [{ value: '', label: '' }, ...]
  placeholder,
  error,
  required = false,
  disabled = false,
}) => {
  return (
    <div className="form-group">
      {label && (
        <label htmlFor={name} className="form-label">
          {label}{" "}
          {required && <span style={{ color: "var(--error-color)" }}>*</span>}
        </label>
      )}
      <select
        id={name}
        name={name}
        value={value}
        className="form-input" // или отдельный класс, например "form-select"
        required={required}
        disabled={disabled}
        onChange={onChange}
      >
        {placeholder && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {options.map((option) => (
          <option
            key={option.value}
            value={option.value}
            disabled={option.disabled}
          >
            {option.label}
          </option>
        ))}
      </select>
      {error && <div className="error-message">{error}</div>}
    </div>
  );
};

export default Select;
