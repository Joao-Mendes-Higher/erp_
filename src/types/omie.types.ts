import { z } from 'zod';

export const erpAddressSchema = z.object({
  street: z.string().optional(),
  number: z.string().optional(),
  district: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  postalCode: z.string().optional(),
  country: z.string().optional(),
});

export type ERPAddress = z.infer<typeof erpAddressSchema>;

export const erpClientSchema = z.object({
  integrationId: z.string().min(1),
  omieId: z.number().optional(),
  legalName: z.string().min(1),
  tradeName: z.string().optional(),
  taxpayerId: z.string().optional(),
  email: z.string().email().optional(),
  phone: z.string().optional(),
  mobile: z.string().optional(),
  address: erpAddressSchema.optional(),
  tags: z.array(z.string().min(1)).optional(),
  characteristics: z.record(z.union([z.string(), z.number(), z.boolean()])).optional(),
  salespersonCode: z.number().optional(),
  isLead: z.boolean().optional(),
});

export type ERPClientRecord = z.infer<typeof erpClientSchema>;

export const erpOpportunityItemSchema = z.object({
  integrationId: z.string().optional(),
  omieId: z.number().optional(),
  description: z.string().optional(),
  quantity: z.number().positive().default(1),
  unitValue: z.number().nonnegative(),
});

export type ERPOpportunityItem = z.infer<typeof erpOpportunityItemSchema>;

const dateSchema = z.union([z.string(), z.date()]);

export const erpOpportunitySchema = z.object({
  integrationId: z.string().min(1),
  omieId: z.number().optional(),
  clientIntegrationId: z.string().optional(),
  clientOmieId: z.number().optional(),
  name: z.string().min(1),
  stageCode: z.number().optional(),
  statusCode: z.number().optional(),
  typeCode: z.number().optional(),
  originCode: z.number().optional(),
  sellerCode: z.number().optional(),
  value: z.number().nonnegative(),
  probability: z.number().min(0).max(100).optional(),
  openedAt: dateSchema,
  forecastCloseAt: dateSchema.optional(),
  closedAt: dateSchema.optional(),
  notes: z.string().optional(),
  items: z.array(erpOpportunityItemSchema).optional(),
  contactOmieId: z.number().optional(),
});

export type ERPOpportunityRecord = z.infer<typeof erpOpportunitySchema>;

export const erpMonthlyVolumeSchema = z.object({
  clientIntegrationId: z.string().min(1),
  clientOmieId: z.number().optional(),
  year: z.number().int().min(2000),
  month: z.number().int().min(1).max(12),
  totalValue: z.number().nonnegative().optional(),
  totalCount: z.number().nonnegative().optional(),
  avgTicket: z.number().nonnegative().optional(),
  margin: z.number().optional(),
});

export type ERPMonthlyVolumeRecord = z.infer<typeof erpMonthlyVolumeSchema>;

export type OmieSyncSuccess = {
  payload: Record<string, unknown>;
  response: unknown;
};

export type OmieSyncError = {
  payload: unknown;
  message: string;
  details?: unknown;
};

export type OmieSyncReport = {
  endpoint: string;
  call: string;
  total: number;
  success: number;
  failure: number;
  successes: OmieSyncSuccess[];
  errors: OmieSyncError[];
};


