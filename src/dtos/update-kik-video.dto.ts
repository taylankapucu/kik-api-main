import { PartialType } from '@nestjs/mapped-types';
import { CreateKikVideoDto } from './create-kik-video.dto';

export class UpdateKikVideoDto extends PartialType(CreateKikVideoDto) {}
