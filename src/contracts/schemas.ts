import { z } from 'zod'

export const MagnetShapeEnum = z.enum([
  'RECTANGLE',
  'CIRCLE',
  'HEART',
  'CUSTOM',
])

export const OrderStatusEnum = z.enum([
  'PENDING',
  'PROCESSING',
  'PRINT_READY',
  'PRINTED',
  'SHIPPED',
  'DELIVERED',
  'CANCELLED',
])

export const ProductSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string().nullable(),
  shape: MagnetShapeEnum,
  widthMm: z.number(),
  heightMm: z.number(),
  priceInCents: z.number().int(),
  active: z.boolean(),
  createdAt: z.date(),
  updatedAt: z.date(),
})

export const DesignFileSchema = z.object({
  id: z.string(),
  originalFilename: z.string(),
  storagePath: z.string(),
  mimeType: z.string(),
  fileSizeBytes: z.number().int(),
  widthPx: z.number().int().nullable(),
  heightPx: z.number().int().nullable(),
  dpiX: z.number().int().nullable(),
  dpiY: z.number().int().nullable(),
  createdAt: z.date(),
})

export const PrintReadyFileSchema = z.object({
  id: z.string(),
  designFileId: z.string(),
  storagePath: z.string(),
  mimeType: z.string(),
  fileSizeBytes: z.number().int(),
  widthPx: z.number().int(),
  heightPx: z.number().int(),
  dpi: z.number().int(),
  createdAt: z.date(),
})

export const OrderItemSchema = z.object({
  id: z.string(),
  orderId: z.string(),
  productId: z.string(),
  designFileId: z.string(),
  quantity: z.number().int(),
  priceInCents: z.number().int(),
})

export const OrderSchema = z.object({
  id: z.string(),
  status: OrderStatusEnum,
  totalInCents: z.number().int(),
  customerEmail: z.string().nullable(),
  customerName: z.string().nullable(),
  createdAt: z.date(),
  updatedAt: z.date(),
  items: z.array(OrderItemSchema),
})
