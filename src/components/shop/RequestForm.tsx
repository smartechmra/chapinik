"use client";

import { useState } from "react";
import { MessageCircle } from "lucide-react";
import { waLink } from "@/data/company";
import { toEnDigits } from "@/lib/format";

export interface RequestField {
  name: string;
  label: string;
  type?: "text" | "tel" | "select" | "textarea";
  options?: string[];
  required?: boolean;
  placeholder?: string;
  ltr?: boolean;
}

/** فرم درخواست عمومی: پیام کامل در واتساپ کارشناس باز می‌شود و چیزی روی سرور ذخیره نمی‌شود */
export function RequestForm({ title, intro, fields, heading, to, submitLabel }: { title: string; intro: string; fields: RequestField[]; heading: string; to: string; submitLabel: string }) {
  const [values, setValues] = useState<Record<string, string>>(() => Object.fromEntries(fields.map((f) => [f.name, f.type === "select" ? f.options?.[0] ?? "" : ""])));
  const [errors, setErrors] = useState<Record<string, string>>({});

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    for (const f of fields) {
      const v = values[f.name]?.trim() ?? "";
      if (f.required && v.length < 2) errs[f.name] = `${f.label} را وارد کنید.`;
      if (f.type === "tel" && v && !/^0\d{10}$/.test(toEnDigits(v).replace(/\D/g, ""))) errs[f.name] = "شماره را مثل ۰۹۱۲۱۲۳۴۵۶۷ وارد کنید.";
    }
    setErrors(errs);
    if (Object.keys(errs).length) return;
    const text = [heading, ...fields.filter((f) => values[f.name]?.trim()).map((f) => `${f.label}: ${values[f.name].trim()}`)].join("\n");
    window.open(waLink(to, text), "_blank", "noopener,noreferrer");
  };

  return (
    <form onSubmit={submit} noValidate className="glass-strong rounded-4xl p-6 sm:p-8">
      <h2 className="font-display text-2xl">{title}</h2>
      <p className="mt-2 leading-8 text-ink-700">{intro}</p>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        {fields.map((f) => {
          const common = {
            id: `rf-${f.name}`,
            value: values[f.name],
            onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setValues({ ...values, [f.name]: e.target.value }),
            className: "input",
            placeholder: f.placeholder,
            dir: f.ltr ? "ltr" : undefined,
            "aria-invalid": Boolean(errors[f.name]),
          };
          return (
            <label key={f.name} htmlFor={`rf-${f.name}`} className={f.type === "textarea" ? "sm:col-span-2" : ""}>
              <span className="label">{f.label}{f.required && " *"}</span>
              {f.type === "select" ? (
                <select {...common}>{f.options?.map((o) => <option key={o}>{o}</option>)}</select>
              ) : f.type === "textarea" ? (
                <textarea {...common} rows={4} className="input resize-none" />
              ) : (
                <input {...common} type={f.type === "tel" ? "tel" : "text"} inputMode={f.type === "tel" ? "tel" : undefined} />
              )}
              {errors[f.name] && <span className="mt-1 block text-sm font-semibold text-red-600">{errors[f.name]}</span>}
            </label>
          );
        })}
      </div>
      <button type="submit" className="btn-wa mt-6 w-full"><MessageCircle className="h-5 w-5" /> {submitLabel}</button>
      <p className="mt-3 text-center text-sm text-ink-600">پیام در واتساپ کارشناس باز می‌شود؛ اطلاعات شما روی سایت ذخیره نمی‌شود.</p>
    </form>
  );
}
