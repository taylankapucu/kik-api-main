import { forwardRef, Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { WpMessage, WpMessageSchema } from 'src/models/wp-message.schema';
import { WpMessageController } from './wp-message.controller';
import { WpMessageService } from './wp-message.service';
import { User, UserSchema } from 'src/models/user.schema';
import { WhatsappModule } from '../whatsapp/whatsapp.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: WpMessage.name, schema: WpMessageSchema },
      { name: User.name, schema: UserSchema },
    ]),
    forwardRef(() => WhatsappModule),
  ],
  controllers: [WpMessageController],
  providers: [WpMessageService],
  exports: [WpMessageService],
})
export class WpMessageModule {}
