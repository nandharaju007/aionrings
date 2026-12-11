import { useRef, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { validateEmail } from '@/lib/email';
import { toast } from 'sonner';
import { TurnstileField, type TurnstileFieldHandle } from '@/components/TurnstileField';
import { TURNSTILE_FIELD, TURNSTILE_SITE_KEY } from '@/lib/turnstile';
import { publicFunctionError } from '@/lib/function-errors';

export const ContactForm = () => {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [sending, setSending] = useState(false);
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const [captchaError, setCaptchaError] = useState<string | null>(null);
  const captchaRef = useRef<TurnstileFieldHandle>(null);

  const emailCheck = validateEmail(form.email);
  const emailHint = form.email.trim() && !emailCheck.ok ? emailCheck.message : null;

  const valid =
    form.name.trim().length > 1 &&
    emailCheck.ok &&
    form.message.trim().length > 4;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!valid || sending) return;
    if (!captchaToken) {
      setCaptchaError('Please complete the security check before sending.');
      return;
    }
    setSending(true);
    try {
      const { error } = await supabase.functions.invoke('send-contact-message', {
        body: { ...form, [TURNSTILE_FIELD]: captchaToken },
      });
      if (error) throw error;
      toast.success("Message sent, we'll reply to you shortly.");
      setForm({ name: '', email: '', subject: '', message: '' });
    } catch (err) {
      console.error('contact form failed:', err);
      toast.error(await publicFunctionError(err, 'Could not send your message. Please email contact@aionrings.com directly.'));
    } finally {
      setSending(false);
      captchaRef.current?.reset();
    }
  };

  const field =
    'w-full bg-canvas/50 border border-border rounded-lg px-4 py-3 text-sm text-ink placeholder:text-muted-foreground focus:outline-none focus:border-primary/60 transition-colors';

  return (
    <form onSubmit={handleSubmit} className="surface-card p-6 md:p-8 space-y-4 mt-6">
      <div className="grid md:grid-cols-2 gap-4">
        <input
          className={field}
          placeholder="Full name"
          value={form.name}
          maxLength={100}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          required
        />
        <input
          className={field}
          type="email"
          placeholder="you@example.com"
          value={form.email}
          maxLength={255}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          required
        />
        {emailHint && <p className="text-xs text-amber-400 md:col-start-2 -mt-2">{emailHint}</p>}
      </div>
      <input
        className={field}
        placeholder="Subject (optional)"
        value={form.subject}
        maxLength={150}
        onChange={(e) => setForm({ ...form, subject: e.target.value })}
      />
      <textarea
        className={`${field} min-h-[140px] resize-y`}
        placeholder="How can we help with your privacy or data request?"
        value={form.message}
        maxLength={4000}
        onChange={(e) => setForm({ ...form, message: e.target.value })}
        required
      />
      <TurnstileField
        ref={captchaRef}
        siteKey={TURNSTILE_SITE_KEY}
        action="contact"
        onTokenChange={setCaptchaToken}
        onError={setCaptchaError}
      />
      {captchaError && <p role="alert" className="text-[13px] text-destructive">{captchaError}</p>}
      <button
        type="submit"
        disabled={!valid || sending}
        className={`btn-primary w-full md:w-auto ${!valid || sending ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
      >
        {sending ? 'Sending…' : 'Send message'}
      </button>
      <p className="text-ink-muted">Messages are sent to contact@aionrings.com. We typically reply within 2 business days.</p>
    </form>
  );
};
