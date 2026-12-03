"use client";

import { useState } from "react";
import { MessageCircle, Send } from "lucide-react";
import { categories } from "@/data/products";
import { company, waLink } from "@/data/company";
import { toEnDigits } from "@/lib/format";

/** فرم مشاوره فوری — پیام کامل را در واتساپ کارشناس باز می‌کند (بدون ذخیره اطلاعات روی سرور) */
export function ContactForm() {
  const [form, setForm] = useState({ name: "", phone: "", company: "", category: categories[0].slug, qty: "", message: "", expert: company.whatsapp[0].number });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setForm({ ...form, [k]: e.target.value });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (form.name.trim().length < 2) errs.name = "نام را وارد کنید.";
    const phone = toEnDigits(form.phone).replace(/\D/g, "");
    if (!/^0?9\d{9}$/.test(phone) && !/^0\d{10}$/.test(phone)) errs.phone = "شماره تماس معتبر نیست.";
    if (form.message.trim().length < 5) errs.message = "توضیح کوتاهی از سفارش بنویسید.";
    setErrors(errs);
    if (Object.keys(errs).length) return;
    const cat = categories.find((c) => c.slug === form.category);
    const text = [
      "سلام، درخواست مشاوره از سایت چاپی نیک:",
      ` نام: ${form.name}${form.company ? ` (${form.company})` : ""}`,
      ` تماس: ${phone}`,
      ` محصول: ${cat?.title ?? "-"}${form.qty ? ` — تیراژ ${form.qty}` : ""}`,
      ` ${form.message}`,
    ].join("\n");
    window.open(waLink(form.expert, text), "_blank", "noopener,noreferrer");
  };

  const err = (k: string) => errors[k] && <p className="mt-1 text-[11px] font-semibold text-red-600">{errors[k]}</p>;

  return (
    <form onSubmit={submit} className="card space-y-4 p-6 sm:p-8" noValidate>
      <div>
        <h2 className="text-xl font-bold">فرم مشاوره فوری</h2>
        <p className="mt-1 text-xs text-ink-500">پیام شما مستقیماً در واتساپ کارشناس انتخابی باز می‌شود.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label><span className="label">نام و نام خانوادگی *</span><input value={form.name} onChange={set("name")} className="input" autoComplete="name" />{err("name")}</label>
        <label><span className="label">شماره تماس *</span><input value={form.phone} onChange={set("phone")} className="input" inputMode="tel" dir="ltr" autoComplete="tel" placeholder="09xxxxxxxxx" />{err("phone")}</label>
        <label><span className="label">نام شرکت / سازمان</span><input value={form.company} onChange={set("company")} className="input" autoComplete="organization" /></label>
        <label><span className="label">تیراژ تقریبی</span><input value={form.qty} onChange={set("qty")} className="input" inputMode="numeric" placeholder="مثلاً ۲۰۰ عدد" /></label>
        <label><span className="label">دسته محصول</span>
          <select value={form.category} onChange={set("category")} className="input">
            {categories.map((c) => <option key={c.slug} value={c.slug}>{c.title}</option>)}
          </select>
        </label>
        <label><span className="label">کارشناس</span>
          <select value={form.expert} onChange={set("expert")} className="input">
            {company.whatsapp.map((w) => <option key={w.number} value={w.number}>{w.label}</option>)}
          </select>
        </label>
      </div>
      <label className="block"><span className="label">توضیحات سفارش *</span><textarea value={form.message} onChange={set("message")} rows={4} className="input resize-none" placeholder="نوع محصول، رنگ، سایزبندی، تاریخ مورد نیاز..." />{err("message")}</label>
      <button type="submit" className="btn-wa w-full"><MessageCircle className="h-4 w-4" /> ارسال در واتساپ <Send className="h-4 w-4 -scale-x-100" /></button>
    </form>
  );
}
