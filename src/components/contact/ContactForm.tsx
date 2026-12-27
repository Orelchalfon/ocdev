import { ChangeEvent, FormEvent, useEffect, useRef, useState } from "react";
import { site } from "../../config/site";
import { useLanguage } from "../../hooks/useLanguage";
import analyticsService from "../../utils/Analytics/analytics";
import TrackedForm from "../ui/TrackedForm";

const FORM_NAME = "Contact Form";
const FORM_ID = "contact-form";

/** Loaded apart from the page: the library throws on import when the browser blocks site data. */
const loadMailer = () => import("@emailjs/browser");

const empty = { message: "", name: "", email: "" };
type Field = keyof typeof empty;
type Status = "idle" | "sending" | "success" | "error";

const ContactForm = ({ initialMessage = "" }: { initialMessage?: string }) => {
  const { c } = useLanguage();
  const text = c.contact.form;
  const [values, setValues] = useState({ ...empty, message: initialMessage });
  const [invalid, setInvalid] = useState<Partial<Record<Field, "required" | "invalidEmail">>>({});
  const [status, setStatus] = useState<Status>("idle");
  const fields = useRef<Partial<Record<Field, HTMLInputElement | HTMLTextAreaElement | null>>>({});

  // Fetched ahead, so sending does not wait for it. A failure is reported on submit.
  useEffect(() => {
    loadMailer().catch(() => undefined);
  }, []);

  const change = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const name = event.target.name as Field;
    setValues((current) => ({ ...current, [name]: event.target.value }));
    setInvalid((current) => ({ ...current, [name]: undefined }));
    if (status !== "sending") setStatus("idle");
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (status === "sending") return;

    const problems: typeof invalid = {};
    (Object.keys(empty) as Field[]).forEach((name) => {
      if (!values[name].trim()) problems[name] = "required";
    });
    if (!problems.email && !/^\S+@\S+\.\S+$/.test(values.email.trim())) problems.email = "invalidEmail";
    setInvalid(problems);
    const first = (Object.keys(empty) as Field[]).find((name) => problems[name]);
    if (first) {
      fields.current[first]?.focus();
      return;
    }

    setStatus("sending");
    try {
      const { default: emailjs } = await loadMailer();
      const result = await emailjs.send(
        "ocdev_services",
        "template_orelyofolio",
        {
          from_name: values.name,
          user_name: values.name,
          user_email: values.email,
          reply_to: values.email,
          subject: `${text.subjectLine} ${values.name}`,
          message: values.message,
          to_email: site.email,
        },
        "ayAReS0YEgu_5jdVT"
      );
      if (result.status !== 200) throw new Error("Failed to send email");
      setStatus("success");
      setValues(empty);
      analyticsService.trackFormEvent({ formName: FORM_NAME, formId: FORM_ID, action: "complete" });
    } catch (error) {
      console.error("Contact form error:", error);
      setStatus("error");
      analyticsService.trackFormEvent({ formName: FORM_NAME, formId: FORM_ID, action: "error" });
    }
  };

  const field = (name: Field, label: string, props: { type?: string; autoComplete?: string; rows?: number } = {}) => {
    const problem = invalid[name];
    const shared = {
      id: `contact-${name}`,
      name,
      value: values[name],
      onChange: change,
      required: true,
      "aria-invalid": problem ? true : undefined,
      "aria-describedby": problem ? `contact-${name}-error` : undefined,
      dir: name === "email" ? "ltr" : values[name] ? "auto" : undefined,
    } as const;
    return (
      <div className={`field field-${name}`}>
        <label htmlFor={shared.id}>{label}</label>
        {props.rows ? (
          <textarea {...shared} rows={props.rows} ref={(node) => (fields.current[name] = node)} />
        ) : (
          <input
            {...shared}
            type={props.type ?? "text"}
            autoComplete={props.autoComplete}
            ref={(node) => (fields.current[name] = node)}
          />
        )}
        {problem && (
          <p className='field-error' id={`contact-${name}-error`}>
            {text[problem]}
          </p>
        )}
      </div>
    );
  };

  return (
    <TrackedForm formName={FORM_NAME} formId={FORM_ID} onSubmit={submit} className='form' noValidate>
      {field("message", text.message, { rows: 4 })}
      {field("name", text.name, { autoComplete: "name" })}
      {field("email", text.emailField, { type: "email", autoComplete: "email" })}
      <button type='submit' className='btn' aria-disabled={status === "sending"}>
        {status === "sending" ? text.sending : text.submit}
      </button>
      <div className='form-status' role='status'>
        {status === "success" && <p data-kind='success'>{text.success}</p>}
        {status === "error" && (
          <p data-kind='error'>
            {text.error} <a href={`mailto:${site.email}`} dir='ltr'>{site.email}</a>
          </p>
        )}
      </div>
    </TrackedForm>
  );
};

export default ContactForm;
