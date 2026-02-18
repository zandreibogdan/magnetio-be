import { Module } from '@nestjs/common'
import { REQUEST } from '@nestjs/core'
import { onError, ORPCError, ORPCModule } from '@orpc/nest'
import { experimental_RethrowHandlerPlugin as RethrowHandlerPlugin } from '@orpc/server/plugins'
import type { Request } from 'express'
import { StorageModule } from './storage/storage.module.js'
import { ProductModule } from './product/product.module.js'
import { DesignModule } from './design/design.module.js'
import { OrderModule } from './order/order.module.js'

declare module '@orpc/nest' {
  interface ORPCGlobalContext {
    request: Request
  }
}

@Module({
  imports: [
    ORPCModule.forRootAsync({
      useFactory: (request: Request) => ({
        interceptors: [
          onError((error) => {
            console.error(error)
          }),
        ],
        context: { request },
        plugins: [
          new RethrowHandlerPlugin({
            filter: (error) => {
              return !(error instanceof ORPCError)
            },
          }),
        ],
      }),
      inject: [REQUEST],
    }),
    StorageModule,
    ProductModule,
    DesignModule,
    OrderModule,
  ],
})
export class AppModule {}
