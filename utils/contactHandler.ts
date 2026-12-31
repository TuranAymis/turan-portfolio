import type { LogMessage } from '../hooks/useTerminal';
import { LogEntry, ToastNotification } from '../types';
import { TranslationDictionary } from '../types';
import { TRANSLATIONS } from '../constants';

/** Every message a visitor sends from the site goes here. */
export const CONTACT_EMAIL = 'aymis.dev@gmail.com';

export type FeedbackType = keyof TranslationDictionary['mail']['feedbackSubjects'];

interface Sender {
  name: string;
  email: string;
  message: string;
}

const buildMail = (subject: string, name: string, body: string) =>
  // A function, so that "$&" in a visitor's name is not read as a pattern.
  `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(`[QA Portfolio] ${subject.replace('{name}', () => name)}`)}&body=${encodeURIComponent(body.replace(/\r?\n/g, '\r\n'))}`;

/** The link that opens the contact form's message in the visitor's e-mail app, in the visitor's language. */
export const buildContactMail = ({ name, email, message }: Sender, { mail }: TranslationDictionary) =>
  buildMail(mail.contactSubject, name, `${mail.name}: ${name}\n${mail.email}: ${email}\n\n${mail.message}:\n${message}`);

/** The same for the feedback window. */
export const buildFeedbackMail = ({ name, email, type, message }: Sender & { type: FeedbackType }, { mail, feedback }: TranslationDictionary) =>
  buildMail(
    mail.feedbackSubjects[type],
    name,
    `${mail.reporter}: ${name}\n${mail.email}: ${email}\n${mail.type}: ${feedback.types[type]}\n\n${mail.message}:\n${message}`,
  );

interface ContactHandlerProps {
  name: string;
  email: string;
  message: string;
  addLog: (message: LogMessage, level: LogEntry['level']) => void;
  spawnToast: (title: string, subtitle: string, type: ToastNotification['type']) => void;
  t: TranslationDictionary;
  onClearForm: () => void;
}

export const handleContactSubmit = (e: React.FormEvent, props: ContactHandlerProps) => {
  e.preventDefault();
  
  const { name, email, message, addLog, spawnToast, t, onClearForm } = props;
  
  // 1. Confirmation
  addLog((lang) => TRANSLATIONS[lang].contactUplinkLog, 'SUCCESS');
  spawnToast(t.contactToastTitle, t.sentSuccess, 'success');
  
  // 2. Open Email Client
  window.location.href = buildContactMail({ name, email, message }, t);

  // 3. Clear Form
  onClearForm();
};

