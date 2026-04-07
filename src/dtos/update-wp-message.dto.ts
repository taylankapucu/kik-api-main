import { PartialType } from '@nestjs/swagger';
import { CreateWpMessageDto } from './create-wp-message.dto';

export class UpdateWpMessageDto extends PartialType(CreateWpMessageDto) {}
