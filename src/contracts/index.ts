import { oc } from '@orpc/contract'
import { z } from 'zod'
import {
  ProductSchema,
  DesignFileSchema,
  PrintReadyFileSchema,
  OrderSchema,
  MagnetShapeEnum,
  OrderStatusEnum,
} from './schemas.js'

// ─── Product Contracts ───

const listProducts = oc
  .route({ method: 'GET', path: '/products' })
  .input(
    z.object({
      active: z.boolean().optional(),
      shape: MagnetShapeEnum.optional(),
    }),
  )
  .output(z.array(ProductSchema))

const getProduct = oc
  .route({ method: 'GET', path: '/products/{id}' })
  .input(z.object({ id: z.string() }))
  .output(ProductSchema)

const createProduct = oc
  .route({ method: 'POST', path: '/products' })
  .input(
    z.object({
      name: z.string().min(1),
      description: z.string().optional(),
      shape: MagnetShapeEnum.default('RECTANGLE'),
      widthMm: z.number().positive(),
      heightMm: z.number().positive(),
      priceInCents: z.number().int().positive(),
    }),
  )
  .output(ProductSchema)

// ─── Design File Contracts ───

const uploadDesign = oc
  .route({ method: 'POST', path: '/designs/upload' })
  .input(
    z.object({
      file: z.instanceof(File),
    }),
  )
  .output(DesignFileSchema)

const getDesign = oc
  .route({ method: 'GET', path: '/designs/{id}' })
  .input(z.object({ id: z.string() }))
  .output(DesignFileSchema)

const processDesign = oc
  .route({ method: 'POST', path: '/designs/{id}/process' })
  .input(
    z.object({
      id: z.string(),
      targetDpi: z.number().int().min(150).max(600).default(300),
      targetWidthMm: z.number().positive().optional(),
      targetHeightMm: z.number().positive().optional(),
    }),
  )
  .output(PrintReadyFileSchema)

// ─── Order Contracts ───

const createOrder = oc
  .route({ method: 'POST', path: '/orders' })
  .input(
    z.object({
      customerEmail: z.string().email().optional(),
      customerName: z.string().optional(),
      items: z
        .array(
          z.object({
            productId: z.string(),
            designFileId: z.string(),
            quantity: z.number().int().positive().default(1),
          }),
        )
        .min(1),
    }),
  )
  .output(OrderSchema)

const getOrder = oc
  .route({ method: 'GET', path: '/orders/{id}' })
  .input(z.object({ id: z.string() }))
  .output(OrderSchema)

const listOrders = oc
  .route({ method: 'GET', path: '/orders' })
  .input(
    z.object({
      status: OrderStatusEnum.optional(),
    }),
  )
  .output(z.array(OrderSchema))

const updateOrderStatus = oc
  .route({ method: 'PATCH', path: '/orders/{id}/status' })
  .input(
    z.object({
      id: z.string(),
      status: OrderStatusEnum,
    }),
  )
  .output(OrderSchema)

// ─── Export Contract ───

export const contract = {
  product: {
    list: listProducts,
    get: getProduct,
    create: createProduct,
  },
  design: {
    upload: uploadDesign,
    get: getDesign,
    process: processDesign,
  },
  order: {
    create: createOrder,
    get: getOrder,
    list: listOrders,
    updateStatus: updateOrderStatus,
  },
}
