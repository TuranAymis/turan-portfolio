import type { LogMessage } from '../hooks/useTerminal';
import { LogEntry, ToastNotification } from '../types';
import { TranslationDictionary } from '../types';
import { TRANSLATIONS } from '../constants';

/** Every message a visitor sends from the site goes here. */
export const CONTACT_EMAIL = 'aymis.dev@gmail.com';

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
  spawnToast('Uplink Successful', t.sentSuccess, 'success');
  
  // 2. Prepare Mailto Link
  const subject = `[QA Portfolio] Transmission from ${name}`;
  const body = `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`;
  const mailtoLink = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

  // 3. Open Email Client
  window.location.href = mailtoLink;

  // 4. Clear Form
  onClearForm();
};

