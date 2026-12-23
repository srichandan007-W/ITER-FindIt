import { useState } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';
import { CAMPUS_LOCATIONS, ITEM_CATEGORIES, CampusLocation, ItemCategory } from '../types';
import { useAuth } from '../context/AuthContext';
import { useAppData } from '../context/AppDataContext';
import { todayIsoDate } from '../utils/format';
import { PageHeader } from '../components/ui/PageHeader';
import { FormField } from '../components/ui/FormField';
import { ImageUploader } from '../components/forms/ImageUploader';

const lostItemSchema = z.object({
  title: z.string().trim().min(3, 'Enter a clear item name (at least 3 characters).').max(80),
  category: z.enum(ITEM_CATEGORIES as [ItemCategory, ...ItemCategory[]]),
  color: z.string().trim().min(2, 'Specify the primary color.'),
  brand: z.string().trim().max(40).optional(),
  description: z
    .string()
    .trim()
    .min(15, 'Add a short helpful description (at least 15 characters).')
    .max(600),
  location: z.enum(CAMPUS_LOCATIONS as [CampusLocation, ...CampusLocation[]]),
  locationDetail: z.string().trim().max(120).optional(),
  dateOccurred: z.string().min(1, 'Select the date you last saw the item.'),
});

type LostItemValues = z.infer<typeof lostItemSchema>;

export default function ReportLostPage() {
  const { user } = useAuth();
  const { createItem } = useAppData();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const paramCat = searchParams.get('category') as ItemCategory | null;
  const defaultCategory: ItemCategory =
    paramCat && ITEM_CATEGORIES.includes(paramCat) ? paramCat : 'Water Bottles';
  const [imageDataUrl, setImageDataUrl] = useState<string | undefined>(undefined);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LostItemValues>({
    resolver: zodResolver(lostItemSchema),
    defaultValues: {
      category: defaultCategory,
      location: 'Library',
      dateOccurred: todayIsoDate(),
    },
  });

  const onSubmit = async (values: LostItemValues) => {
    if (!user) return;
    await new Promise((r) => setTimeout(r, 350));
    const created = createItem({
      type: 'lost',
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
    });
    toast.success('Lost item report saved locally.');
    navigate(`/items/${created.id}`, { state: { justCreated: true } });
  };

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
        title="Report a lost item"
        description="Provide clear details about what went missing. Avoid including private phone numbers, passwords, or ID card numbers in the public description."
      />

      <form onSubmit={handleSubmit(onSubmit)} className="card-surface space-y-6 p-6 sm:p-8" noValidate>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <FormField
              label="Item Name"
              htmlFor="lost-title"
              required
              hint="Be descriptive, e.g., Black Milton Insulated Bottle (750ml)."
              error={errors.title?.message}
            >
              <input
                id="lost-title"
                type="text"
                {...register('title')}
                placeholder="What did you lose?"
                className="h-11 w-full rounded-lg border border-[#DCE2E6] bg-white px-3.5 text-sm text-[#17212B] focus:border-[#2457A7] focus:outline-none"
              />
            </FormField>
          </div>

          <FormField label="Category" htmlFor="lost-category" required error={errors.category?.message}>
            <select
              id="lost-category"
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

          <FormField label="Primary Color" htmlFor="lost-color" required error={errors.color?.message}>
            <input
              id="lost-color"
              type="text"
              {...register('color')}
              placeholder="e.g., Matte Black, Navy Blue"
              className="h-11 w-full rounded-lg border border-[#DCE2E6] bg-white px-3.5 text-sm text-[#17212B] focus:border-[#2457A7] focus:outline-none"
            />
          </FormField>

          <FormField label="Brand (optional)" htmlFor="lost-brand" error={errors.brand?.message}>
            <input
              id="lost-brand"
              type="text"
              {...register('brand')}
              placeholder="e.g., Milton, Casio, Wildcraft"
              className="h-11 w-full rounded-lg border border-[#DCE2E6] bg-white px-3.5 text-sm text-[#17212B] focus:border-[#2457A7] focus:outline-none"
            />
          </FormField>

          <FormField label="Date Lost" htmlFor="lost-date" required error={errors.dateOccurred?.message}>
            <input
              id="lost-date"
              type="date"
              max={todayIsoDate()}
              {...register('dateOccurred')}
              className="h-11 w-full rounded-lg border border-[#DCE2E6] bg-white px-3.5 text-sm text-[#17212B] tabular-nums focus:border-[#2457A7] focus:outline-none"
            />
          </FormField>

          <FormField label="Last Seen Location" htmlFor="lost-location" required error={errors.location?.message}>
            <select
              id="lost-location"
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

          <FormField
            label="Specific Spot / Block (optional)"
            htmlFor="lost-location-detail"
            error={errors.locationDetail?.message}
          >
            <input
              id="lost-location-detail"
              type="text"
              {...register('locationDetail')}
              placeholder="e.g., E-Block 2nd floor, near Room 204"
              className="h-11 w-full rounded-lg border border-[#DCE2E6] bg-white px-3.5 text-sm text-[#17212B] focus:border-[#2457A7] focus:outline-none"
            />
          </FormField>
        </div>

        <FormField
          label="Description"
          htmlFor="lost-description"
          required
          hint="Mention useful features without giving away every private detail if you want to verify finders later."
          error={errors.description?.message}
        >
          <textarea
            id="lost-description"
            rows={4}
            {...register('description')}
            placeholder="Describe size, visible wear, case details, or circumstances..."
            className="w-full rounded-lg border border-[#DCE2E6] bg-white p-3.5 text-sm text-[#17212B] focus:border-[#2457A7] focus:outline-none"
          />
        </FormField>

        <ImageUploader
          label="Photo Upload (optional)"
          value={imageDataUrl}
          onChange={setImageDataUrl}
        />

        <div className="flex flex-wrap items-center justify-end gap-3 border-t border-[#DCE2E6] pt-6">
          <Link to="/explore" className="btn-secondary">
            Cancel
          </Link>
          <button type="submit" disabled={isSubmitting} className="btn-primary">
            {isSubmitting ? 'Publishing report...' : 'Submit Lost Report'}
          </button>
        </div>
      </form>
    </div>
  );
}
