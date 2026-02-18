import { Controller } from '@nestjs/common'
import { Implement, implement, ORPCError } from '@orpc/nest'
import { contract } from '../contracts/index.js'
import { PrismaService } from '../prisma/prisma.service.js'

@Controller()
export class ProductController {
  constructor(private readonly prisma: PrismaService) {}

  @Implement(contract.product.list)
  list() {
    return implement(contract.product.list).handler(async ({ input }) => {
      const where: Record<string, unknown> = {}
      if (input.active !== undefined) where.active = input.active
      if (input.shape !== undefined) where.shape = input.shape

      return this.prisma.product.findMany({ where })
    })
  }

  @Implement(contract.product.get)
  get() {
    return implement(contract.product.get).handler(async ({ input }) => {
      const product = await this.prisma.product.findUnique({
        where: { id: input.id },
      })
      if (!product) {
        throw new ORPCError('NOT_FOUND', { message: 'Product not found' })
      }
      return product
    })
  }

  @Implement(contract.product.create)
  create() {
    return implement(contract.product.create).handler(async ({ input }) => {
      return this.prisma.product.create({ data: input })
    })
  }
}
