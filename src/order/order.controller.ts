import { Controller } from '@nestjs/common'
import { Implement, implement, ORPCError } from '@orpc/nest'
import { contract } from '../contracts/index.js'
import { PrismaService } from '../prisma/prisma.service.js'

@Controller()
export class OrderController {
  constructor(private readonly prisma: PrismaService) {}

  @Implement(contract.order.create)
  create() {
    return implement(contract.order.create).handler(async ({ input }) => {
      const productIds = input.items.map((i) => i.productId)
      const products = await this.prisma.product.findMany({
        where: { id: { in: productIds }, active: true },
      })

      if (products.length !== productIds.length) {
        throw new ORPCError('BAD_REQUEST', {
          message: 'One or more products not found or inactive',
        })
      }

      const designIds = input.items.map((i) => i.designFileId)
      const designs = await this.prisma.designFile.findMany({
        where: { id: { in: designIds } },
      })

      if (designs.length !== designIds.length) {
        throw new ORPCError('BAD_REQUEST', {
          message: 'One or more design files not found',
        })
      }

      const productMap = new Map(products.map((p) => [p.id, p]))

      const itemsData = input.items.map((item) => {
        const product = productMap.get(item.productId)!
        return {
          productId: item.productId,
          designFileId: item.designFileId,
          quantity: item.quantity,
          priceInCents: product.priceInCents * item.quantity,
        }
      })

      const totalInCents = itemsData.reduce(
        (sum, item) => sum + item.priceInCents,
        0,
      )

      return this.prisma.order.create({
        data: {
          customerEmail: input.customerEmail,
          customerName: input.customerName,
          totalInCents,
          items: {
            create: itemsData,
          },
        },
        include: { items: true },
      })
    })
  }

  @Implement(contract.order.get)
  get() {
    return implement(contract.order.get).handler(async ({ input }) => {
      const order = await this.prisma.order.findUnique({
        where: { id: input.id },
        include: { items: true },
      })
      if (!order) {
        throw new ORPCError('NOT_FOUND', { message: 'Order not found' })
      }
      return order
    })
  }

  @Implement(contract.order.list)
  list() {
    return implement(contract.order.list).handler(async ({ input }) => {
      const where: Record<string, unknown> = {}
      if (input.status) where.status = input.status

      return this.prisma.order.findMany({
        where,
        include: { items: true },
        orderBy: { createdAt: 'desc' },
      })
    })
  }

  @Implement(contract.order.updateStatus)
  updateStatus() {
    return implement(contract.order.updateStatus).handler(
      async ({ input }) => {
        const order = await this.prisma.order.findUnique({
          where: { id: input.id },
        })
        if (!order) {
          throw new ORPCError('NOT_FOUND', { message: 'Order not found' })
        }

        return this.prisma.order.update({
          where: { id: input.id },
          data: { status: input.status },
          include: { items: true },
        })
      },
    )
  }
}
