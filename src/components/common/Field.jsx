import {useId} from "react";
import NumberInput from "./NumberInput";
export default function Field({
  label,
  value,
  onChange,
  type = "text",
  placeholder,
  min,
  max,
  step,
  required = false,
  disabled = false,
}) {
  const id=useId();
  return (
    <div className="block">
      <label htmlFor={id} className="mb-2 block font-black text-slate-700 dark:text-slate-200">
        {label}
      </label>

      {type === "number" ? <NumberInput id={id} label={label} value={value} onChange={onChange} min={min} max={max} step={step} placeholder={placeholder} required={required} disabled={disabled}/> : <input
        id={id}
        type={type}
        value={value ?? ""}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        min={min}
        max={max}
        step={step}
        required={required}
        disabled={disabled}
        className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 font-bold text-slate-950 placeholder:text-slate-400 outline-none focus:border-brand-500 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-brand-400"
      />}
    </div>
  );
}
