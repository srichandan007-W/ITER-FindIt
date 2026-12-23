import { useState, FormEvent } from 'react';
import { toast } from 'sonner';
import { PageHeader } from '../components/ui/PageHeader';
import { FormField } from '../components/ui/FormField';

export default function PrivacyPage() {
  const [issueText, setIssueText] = useState('');
  const [issueEmail, setIssueEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!issueText.trim()) return;
    setSubmitted(true);
    toast.success('Issue report logged locally (prototype).');
    setIssueText('');
    setIssueEmail('');
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <PageHeader
        eyebrow="About & Privacy"
        title="Privacy information"
        description="How ITER FindIt protects personal details and what this frontend prototype stores in your browser."
      />

      <div className="space-y-8 text-[15px] leading-relaxed text-[#525E69]">
        <section className="card-surface p-6">
          <h2 className="font-display text-lg font-semibold text-[#17212B]">
            Prototype data disclaimer
          </h2>
          <p className="mt-2">
            This version of ITER FindIt is an interactive frontend prototype. All pre-loaded item reports, claims, notifications, and accounts are fictional demonstration records. Any new reports or photos you add are stored exclusively in your browser&apos;s local storage and are not transmitted to an external server.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-lg font-semibold text-[#17212B]">
            1. Keeping contact details private
          </h2>
          <p>
            Public item listings never display student phone numbers, personal email addresses, or hostel room numbers. Ownership verification happens through targeted questions answered during a claim request.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-lg font-semibold text-[#17212B]">
            2. Handling sensitive items
          </h2>
          <p>
            For ID cards, wallets, or electronics, we recommend photographing the outer case or concealing card numbers and serial codes. Mention exact custody locations only as general campus collection points.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-lg font-semibold text-[#17212B]">
            3. Simulated authentication &amp; matching
          </h2>
          <p>
            Login and registration screens demonstrate future workflows and never store passwords in local storage. Potential match percentages are simulated rule-based demo scores, not automated computer-vision results or guarantees of ownership.
          </p>
        </section>

        <section id="report-issue" className="border-t border-[#DCE2E6] pt-8">
          <h2 className="font-display text-lg font-semibold text-[#17212B]">
            Report an issue
          </h2>
          <p className="mt-1.5 text-sm text-[#66717D]">
            Spot a misleading listing or UI problem in this prototype? Share a brief note below.
          </p>

          {submitted ? (
            <div className="mt-4 rounded-lg border border-[#B8DDD0] bg-[#E9F4F0] p-4 text-sm text-[#1F6F57]">
              Thank you — your feedback was recorded locally for this demonstration session.
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-4 space-y-4 max-w-lg">
              <FormField label="Your Email (optional)" htmlFor="issue-email">
                <input
                  id="issue-email"
                  type="email"
                  value={issueEmail}
                  onChange={(e) => setIssueEmail(e.target.value)}
                  placeholder="name@iter.example"
                  className="h-11 w-full rounded-lg border border-[#DCE2E6] bg-white px-3.5 text-sm text-[#17212B] focus:border-[#2457A7] focus:outline-none"
                />
              </FormField>
              <FormField label="Describe the issue" htmlFor="issue-text" required>
                <textarea
                  id="issue-text"
                  required
                  rows={4}
                  value={issueText}
                  onChange={(e) => setIssueText(e.target.value)}
                  placeholder="Provide item ID or page URL and a short description..."
                  className="w-full rounded-lg border border-[#DCE2E6] bg-white p-3.5 text-sm text-[#17212B] focus:border-[#2457A7] focus:outline-none"
                />
              </FormField>
              <button type="submit" className="btn-primary">
                Submit Issue Report
              </button>
            </form>
          )}
        </section>
      </div>
    </div>
  );
}
