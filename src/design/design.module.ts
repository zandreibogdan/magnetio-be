import { Module } from '@nestjs/common'
import { ProcessingModule } from '../processing/processing.module.js'
import { DesignController } from './design.controller.js'

@Module({
  imports: [ProcessingModule],
  controllers: [DesignController],
})
export class DesignModule {}
