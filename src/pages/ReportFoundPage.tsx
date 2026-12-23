import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';
import {
  CAMPUS_LOCATIONS,
  ITEM_CATEGORIES,
  CampusLocation,
  CustodyStatus,
  ItemCategory,
  ItemReport,
  MatchSuggestion,
} from '../types';
import { useAuth } from '../context/AuthContext';
import { useAppData } from '../context/AppDataContext';
import { todayIsoDate } from '../utils/format';
import { computePotentialMatches } from '../utils/matching';
import { PageHeader } from '../components/ui/PageHeader';
import { FormField } from '../components/ui/FormField';
import { ImageUploader } from '../components/forms/ImageUploader';
import { MatchCard } from '../components/matching/MatchCard';

const foundItemSchema = z.object({
  title: z.string().trim().min(3, 'Enter a clear item name (at least 3 characters).').max(80),
  category: z.enum(ITEM_CATEGORIES as [ItemCategory, ...ItemCategory[]]),
  color: z.string().trim().min(2, 'Specify the primary color.'),
  brand: z.string().trim().max(40).optional(),
  description: z
    .string()
    .trim()
    .min(15, 'Add a brief description without revealing private ownership answers.')
    .max(600),
  location: z.enum(CAMPUS_LOCATIONS as [CampusLocation, ...CampusLocation[]]),
  locationDetail: z.string().trim().max(120).optional(),
  dateOccurred: z.string().min(1, 'Select the date the item was found.'),
  custodyStatus: z.enum(['finder_holding', 'collection_point']),
  verificationPrompt1: z
    .string()
    .trim()
    .min(8, 'Add at least one verification question to protect ownership.'),
  verificationPrompt2: z.string().trim().optional(),
});

type FoundItemValues = z.infer<typeof foundItemSchema>;

export default function ReportFoundPage() {
  const { user } = useAuth();
  const { items, createItem } = useAppData();
  const [imageDataUrl, setImageDataUrl] = useState<string | undefined>(undefined);
  const [createdReport, setCreatedReport] = useState<ItemReport | null>(null);
  const [suggestedMatches, setSuggestedMatches] = useState<MatchSuggestion[]>([]);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FoundItemValues>({
    resolver: zodResolver(foundItemSchema),
    defaultValues: {
      category: 'Water Bottles',
      location: 'Academic Block',
      dateOccurred: todayIsoDate(),
      custodyStatus: 'collection_point',
      verificationPrompt1: 'Can you describe a distinctive mark or detail not visible in the listing?',
    },
  });

  const onSubmit = async (values: FoundItemValues) => {
    if (!user) return;
    await new Promise((r) => setTimeout(r, 350));

    const questions = [
      { id: 'vq-1', prompt: values.verificationPrompt1 },
      ...(values.verificationPrompt2?.trim()
        ? [{ id: 'vq-2', prompt: values.verificationPrompt2.trim() }]
        : []),
    ];

    const created = createItem({
      type: 'found',
      title: values.title,
      category: values.category,
      color: values.color,
      brand: values.brand || undefined,
      description: values.description,
      location: values.location,
      locationDetail: values.locationDetail || undefined,
      dateOccurred: values.dateOccurred,
      imageUrl: imageDataUrl,
      imageIsLocal: Boolean(imageDataUrl),
      reporterId: user.id,
      reporterName: user.name,
      custodyStatus: values.custodyStatus as CustodyStatus,
      custodyNote:
        values.custodyStatus === 'collection_point'
          ? 'Deposited at a designated campus collection point (no private storage details shown publicly).'
          : 'Safeguarded by the finder until a verified claim is approved.',
      verificationQuestions: questions,
    });

    const matches = computePotentialMatches(created, [created, ...items], 3);
    setCreatedReport(created);
    setSuggestedMatches(matches);
    toast.success('Found item report published locally.');
  };

  if (createdReport) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="card-surface p-6 sm:p-8">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#E9F4F0] text-[#1F6F57]">
              <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h1 className="font-display text-2xl font-semibold text-[#17212B]">
                Found report saved
              </h1>
              <p className="mt-1.5 text-sm leading-relaxed text-[#66717D]">
                &ldquo;{createdReport.title}&rdquo; is now listed on ITER FindIt without exposing private contact or storage details.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link to={`/items/${createdReport.id}`} className="btn-primary">
                  View Listing Details
                </Link>
                <Link to="/my-posts" className="btn-secondary">
                  Manage My Reports
                </Link>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-10">
          <h2 className="font-display text-xl font-semibold text-[#17212B]">
            Potential matching lost reports (simulated)
          </h2>
          <p className="mt-1 text-sm text-[#66717D]">
            Check whether any active lost reports look like the item you found.
          </p>

          {suggestedMatches.length > 0 ? (
            <div className="mt-5 space-y-5">
              {suggestedMatches.map((m) => (
                <MatchCard key={m.candidateItem.id} match={m} />
              ))}
            </div>
          ) : (
            <p className="mt-4 card-surface p-5 text-sm text-[#66717D]">
              No close lost reports matched this item yet. It will stay visible in Explore while owners search.
            </p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
      <Link
        to="/dashboard"
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-[#66717D] hover:text-[#17212B]"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>Back to Dashboard</span>
      </Link>

      <PageHeader
        eyebrow="New Report"
        title="Report a found item"
        description="Help reunite a classmate with their belonging. Keep one or two identifying details private so claimants can verify ownership."
      />

      <form onSubmit={handleSubmit(onSubmit)} className="card-surface space-y-6 p-6 sm:p-8" noValidate>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <FormField label="Item Name" htmlFor="found-title" required error={errors.title?.message}>
              <input
                id="found-title"
                type="text"
                {...register('title')}
                placeholder="e.g., White Wireless Earbuds Case"
                className="h-11 w-full rounded-lg border border-[#DCE2E6] bg-white px-3.5 text-sm text-[#17212B] focus:border-[#2457A7] focus:outline-none"
              />
            </FormField>
          </div>

          <FormField label="Category" htmlFor="found-category" required error={errors.category?.message}>
            <select
              id="found-category"
              {...register('category')}
              className="h-11 w-full rounded-lg border border-[#DCE2E6] bg-white px-3.5 text-sm text-[#17212B] focus:border-[#2457A7] focus:outline-none"
            >
              {ITEM_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </FormField>

          <FormField label="Primary Color" htmlFor="found-color" required error={errors.color?.message}>
            <input
              id="found-color"
              type="text"
              {...register('color')}
              placeholder="e.g., White, Silver & Brown"
              className="h-11 w-full rounded-lg border border-[#DCE2E6] bg-white px-3.5 text-sm text-[#17212B] focus:border-[#2457A7] focus:outline-none"
            />
          </FormField>

          <FormField label="Brand (optional)" htmlFor="found-brand">
            <input
              id="found-brand"
              type="text"
              {...register('brand')}
              placeholder="Optional — leave blank to ask claimant"
              className="h-11 w-full rounded-lg border border-[#DCE2E6] bg-white px-3.5 text-sm text-[#17212B] focus:border-[#2457A7] focus:outline-none"
            />
          </FormField>

          <FormField label="Date Found" htmlFor="found-date" required error={errors.dateOccurred?.message}>
            <input
              id="found-date"
              type="date"
              max={todayIsoDate()}
              {...register('dateOccurred')}
              className="h-11 w-full rounded-lg border border-[#DCE2E6] bg-white px-3.5 text-sm text-[#17212B] tabular-nums focus:border-[#2457A7] focus:outline-none"
            />
          </FormField>

          <FormField label="Found Location" htmlFor="found-location" required error={errors.location?.message}>
            <select
              id="found-location"
              {...register('location')}
              className="h-11 w-full rounded-lg border border-[#DCE2E6] bg-white px-3.5 text-sm text-[#17212B] focus:border-[#2457A7] focus:outline-none"
            >
              {CAMPUS_LOCATIONS.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>
          </FormField>

          <FormField label="General Area (optional)" htmlFor="found-detail">
            <input
              id="found-detail"
              type="text"
              {...register('locationDetail')}
              placeholder="e.g., Central Library reading room"
              className="h-11 w-full rounded-lg border border-[#DCE2E6] bg-white px-3.5 text-sm text-[#17212B] focus:border-[#2457A7] focus:outline-none"
            />
          </FormField>
        </div>

        <FormField
          label="Public Description"
          htmlFor="found-description"
          required
          hint="Do not expose sensitive card digits, personal contact details, or exact locker/room storage spots."
          error={errors.description?.message}
        >
          <textarea
            id="found-description"
            rows={4}
            {...register('description')}
            placeholder="General visible appearance and approximate time found..."
            className="w-full rounded-lg border border-[#DCE2E6] bg-white p-3.5 text-sm text-[#17212B] focus:border-[#2457A7] focus:outline-none"
          />
        </FormField>

        <fieldset className="space-y-3 border-t border-[#DCE2E6] pt-5">
          <legend className="text-sm font-medium text-[#17212B]">
            Current Custody Status <span className="text-[#C84A42]">*</span>
          </legend>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-[#DCE2E6] bg-[#FAFBFA] p-3.5 has-[:checked]:border-[#2457A7] has-[:checked]:bg-[#EDF2FA]">
              <input
                type="radio"
                value="finder_holding"
                {...register('custodyStatus')}
                className="mt-1 accent-[#2457A7]"
              />
              <span>
                <span className="block text-sm font-medium text-[#17212B]">
                  I currently have the item.
                </span>
                <span className="mt-0.5 block text-xs text-[#66717D]">
                  Your contact info stays hidden until a claim is approved.
                </span>
              </span>
            </label>
            <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-[#DCE2E6] bg-[#FAFBFA] p-3.5 has-[:checked]:border-[#2457A7] has-[:checked]:bg-[#EDF2FA]">
              <input
                type="radio"
                value="collection_point"
                {...register('custodyStatus')}
                className="mt-1 accent-[#2457A7]"
              />
              <span>
                <span className="block text-sm font-medium text-[#17212B]">
                  At a designated collection point.
                </span>
                <span className="mt-0.5 block text-xs text-[#66717D]">
                  Exact desk instructions appear only after verification.
                </span>
              </span>
            </label>
          </div>
        </fieldset>

        <div className="space-y-4 border-t border-[#DCE2E6] pt-5">
          <h2 className="font-display text-sm font-semibold text-[#17212B]">
            Ownership Verification Questions
          </h2>
          <FormField
            label="Question 1"
            htmlFor="vq-1"
            required
            error={errors.verificationPrompt1?.message}
          >
            <input
              id="vq-1"
              type="text"
              {...register('verificationPrompt1')}
              className="h-11 w-full rounded-lg border border-[#DCE2E6] bg-white px-3.5 text-sm text-[#17212B] focus:border-[#2457A7] focus:outline-none"
            />
          </FormField>
          <FormField label="Question 2 (optional)" htmlFor="vq-2">
            <input
              id="vq-2"
              type="text"
              {...register('verificationPrompt2')}
              placeholder="e.g., What brand is it or what items were inside?"
              className="h-11 w-full rounded-lg border border-[#DCE2E6] bg-white px-3.5 text-sm text-[#17212B] focus:border-[#2457A7] focus:outline-none"
            />
          </FormField>
        </div>

        <ImageUploader
          label="Item Photo (optional)"
          value={imageDataUrl}
          onChange={setImageDataUrl}
        />

        <div className="flex flex-wrap items-center justify-end gap-3 border-t border-[#DCE2E6] pt-6">
          <Link to="/explore" className="btn-secondary">
            Cancel
          </Link>
          <button type="submit" disabled={isSubmitting} className="btn-primary">
            {isSubmitting ? 'Saving report...' : 'Submit Found Report'}
          </button>
        </div>
      </form>
    </div>
  );
}
