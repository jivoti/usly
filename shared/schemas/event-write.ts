import { z } from 'zod'
import { isValidDateOnly, isValidTimeOnly } from '../utils/event-datetime'

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .nullable()
    .optional()
    .transform((value) => (value && value.length > 0 ? value : null))

export const eventWriteSchema = z
  .object({
    typeId: z.string().uuid(),
    title: z.string().trim().min(2).max(160),
    description: optionalText(2000),
    date: z.string().refine(isValidDateOnly, { message: 'تاریخ رویداد معتبر نیست.' }),
    startTime: z
      .string()
      .trim()
      .nullable()
      .optional()
      .transform((value) => (value && value.length > 0 ? value : null))
      .refine((value) => value === null || isValidTimeOnly(value), { message: 'ساعت شروع معتبر نیست.' }),
    endTime: z
      .string()
      .trim()
      .nullable()
      .optional()
      .transform((value) => (value && value.length > 0 ? value : null))
      .refine((value) => value === null || isValidTimeOnly(value), { message: 'ساعت پایان معتبر نیست.' }),
    venueName: optionalText(160),
    venueAddress: optionalText(300),
    timezone: z.string().trim().min(1).max(64).optional(),
  })
  .superRefine((value, ctx) => {
    if (value.endTime && !value.startTime) {
      ctx.addIssue({
        code: 'custom',
        path: ['endTime'],
        message: 'برای تعیین پایان، ساعت شروع لازم است.',
      })
    }

    if (value.startTime && value.endTime && value.endTime < value.startTime) {
      ctx.addIssue({
        code: 'custom',
        path: ['endTime'],
        message: 'ساعت پایان نمی‌تواند قبل از ساعت شروع باشد.',
      })
    }
  })

export type EventWriteInput = z.infer<typeof eventWriteSchema>
